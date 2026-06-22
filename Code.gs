/**
 * EFES · Control de Insumos — Base de datos central
 * ---------------------------------------------------
 * Esto convierte una Google Sheet en una base de datos compartida:
 * todos los locales escriben y leen del mismo lugar.
 *
 * CÓMO SE INSTALA (resumen, el detalle está en el README):
 * 1. Crear una Google Sheet nueva y vacía.
 * 2. Extensiones > Apps Script.
 * 3. Borrar todo el código de ejemplo y pegar ESTE archivo completo.
 * 4. Implementar > Nueva implementación > tipo "Aplicación web".
 *    - Ejecutar como: Yo (tu cuenta)
 *    - Quién tiene acceso: Cualquier usuario
 * 5. Copiar la URL que te da y pegarla en el dashboard (pestaña Datos > Sincronización).
 *
 * No hay que tocar nada más de este archivo.
 */

const SHEET_INSUMOS = 'Insumos';
const SHEET_MOVIMIENTOS = 'Movimientos';
const HEADERS_INSUMOS = ['id', 'nombre', 'categoria', 'unidad', 'costo', 'sede'];
const HEADERS_MOVIMIENTOS = ['id', 'sede', 'insumoId', 'fecha', 'stockInicial', 'compra', 'despDevol', 'stockFinal', 'egresoTeorico', 'seq'];

function getOrCreateSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.setFrozenRows(1);
  }
  return sh;
}

function sheetToObjects_(sh, headers) {
  const values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  const fileHeaders = values[0];
  return values.slice(1)
    .filter(row => row[0] !== '' && row[0] !== null)
    .map(row => {
      const obj = {};
      fileHeaders.forEach((h, i) => { obj[h] = row[i]; });
      return obj;
    });
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function rowFromObject_(headers, obj) {
  return headers.map(h => (obj[h] !== undefined && obj[h] !== null) ? obj[h] : '');
}

function upsertRow_(sheetName, headers, obj) {
  const sh = getOrCreateSheet_(sheetName, headers);
  if (!obj || !obj.id) return;
  const values = sh.getDataRange().getValues();
  const idCol = headers.indexOf('id');
  for (let r = 1; r < values.length; r++) {
    if (String(values[r][idCol]) === String(obj.id)) {
      sh.getRange(r + 1, 1, 1, headers.length).setValues([rowFromObject_(headers, obj)]);
      return;
    }
  }
  sh.appendRow(rowFromObject_(headers, obj));
}

function deleteRow_(sheetName, headers, id) {
  const sh = getOrCreateSheet_(sheetName, headers);
  const values = sh.getDataRange().getValues();
  for (let r = values.length - 1; r >= 1; r--) {
    if (String(values[r][0]) === String(id)) {
      sh.deleteRow(r + 1);
      return;
    }
  }
}

/** Lecturas: GET ?action=getAll */
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'getAll';
  if (action === 'getAll') {
    const insumos = sheetToObjects_(getOrCreateSheet_(SHEET_INSUMOS, HEADERS_INSUMOS), HEADERS_INSUMOS);
    const movimientos = sheetToObjects_(getOrCreateSheet_(SHEET_MOVIMIENTOS, HEADERS_MOVIMIENTOS), HEADERS_MOVIMIENTOS);
    return jsonResponse_({ ok: true, insumos: insumos, movimientos: movimientos });
  }
  return jsonResponse_({ ok: false, error: 'acción GET no reconocida: ' + action });
}

/**
 * Escrituras: POST con body JSON: { action: '...', ... }
 * Importante: el dashboard manda Content-Type: text/plain a propósito
 * (evita el preflight CORS que Apps Script no maneja bien). Acá igual
 * se interpreta el contenido como JSON sin problema.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const body = JSON.parse(e.postData.contents);
    const action = body.action;

    if (action === 'saveInsumo') {
      upsertRow_(SHEET_INSUMOS, HEADERS_INSUMOS, body.insumo);
      return jsonResponse_({ ok: true });
    }
    if (action === 'deleteInsumo') {
      deleteRow_(SHEET_INSUMOS, HEADERS_INSUMOS, body.id);
      return jsonResponse_({ ok: true });
    }
    if (action === 'saveMovimiento') {
      upsertRow_(SHEET_MOVIMIENTOS, HEADERS_MOVIMIENTOS, body.movimiento);
      return jsonResponse_({ ok: true });
    }
    if (action === 'deleteMovimiento') {
      deleteRow_(SHEET_MOVIMIENTOS, HEADERS_MOVIMIENTOS, body.id);
      return jsonResponse_({ ok: true });
    }
    if (action === 'bulkSync') {
      // Suma/actualiza por id. Nunca borra lo que ya estaba en la nube — es seguro de correr más de una vez.
      (body.insumos || []).forEach(function (i) { upsertRow_(SHEET_INSUMOS, HEADERS_INSUMOS, i); });
      (body.movimientos || []).forEach(function (m) { upsertRow_(SHEET_MOVIMIENTOS, HEADERS_MOVIMIENTOS, m); });
      return jsonResponse_({ ok: true });
    }
    return jsonResponse_({ ok: false, error: 'acción POST no reconocida: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
