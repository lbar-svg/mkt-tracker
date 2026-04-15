const { createClient } = require('@supabase/supabase-js');

const TABLE_NAME = 'tasks';
const ALLOWED_SECTIONS = ['mkt', 'areas', 'followup', 'meeting'];
const ALLOWED_STATUS = ['priority', 'done', 'followup', 'pending', 'meeting'];

const DEFAULT_TASKS = [
  { id: 1, section: 'mkt', name: 'Manual de marca BSF', area: 'MKT', status: 'done', note: 'Completado y enviado', date: '2026-04-11' },
  { id: 2, section: 'mkt', name: 'Manual de marca Aldea Logística', area: 'MKT', status: 'done', note: 'Completado y enviado', date: '2026-04-09' },
  { id: 3, section: 'mkt', name: 'Propuestas de personajes Gerencias', area: 'MKT', status: 'done', note: 'Completado y enviado', date: '' },
  { id: 4, section: 'areas', name: 'Banner para feria de seguridad', area: 'Admin', status: 'pending', note: 'Pendiente de aprobación — solicitado por área Administrativa', date: '' },
  { id: 5, section: 'areas', name: 'Placa área Sostenibilidad', area: 'Sost.', status: 'done', note: 'Enviado', date: '' },
  { id: 6, section: 'areas', name: 'Comunicado plataforma virtual', area: 'TI', status: 'pending', note: 'Pendiente de aprobación — comunicado sobre plataforma virtual', date: '' },
  { id: 7, section: 'areas', name: 'Brandeo bus administrativo', area: 'Ops', status: 'pending', note: 'Postergado. Diferencia de opiniones sobre diseño final. Se realizó versión final más sutil.', date: '' },
  { id: 8, section: 'areas', name: 'Brandeo comedor Villa el Salvador', area: 'Ops', status: 'followup', note: 'Pendiente revisión — conversado usar mismo brandeo que PL. Siguen llegando correos.', date: '' },
  { id: 9, section: 'followup', name: 'Brochure Aldea Planyt', area: 'MKT', status: 'followup', note: 'Aprobación pendiente', date: '' },
  { id: 10, section: 'followup', name: 'Cotización brandeo camioneta OP', area: 'Ops', status: 'followup', note: '', date: '' },
  { id: 11, section: 'followup', name: 'Propuestas agencias de MKT', area: 'MKT', status: 'followup', note: 'Cotizaciones en proceso', date: '' },
  { id: 12, section: 'followup', name: 'Actualización tomas 360° timelapse', area: 'MKT', status: 'followup', note: '', date: '' },
  { id: 13, section: 'followup', name: 'Tarjetas corridas Karima', area: 'MKT', status: 'followup', note: 'En proceso', date: '' },
  { id: 14, section: 'followup', name: 'Cartel para Sostenibilidad', area: 'Sost.', status: 'done', note: 'Marcelo', date: '' },
  { id: 15, section: 'followup', name: 'Cotización actualizada Damnys', area: 'MKT', status: 'done', note: '', date: '' },
  { id: 16, section: 'followup', name: 'Video 360° timelapse', area: 'MKT', status: 'done', note: '', date: '' },
  { id: 17, section: 'followup', name: 'Página de pago Yluye', area: 'MKT', status: 'done', note: 'Paola', date: '' },
  { id: 18, section: 'meeting', name: 'Reunión con agencia Medialab', area: 'Meet.', status: 'meeting', note: 'Pendiente de confirmar. Incluye envío de información.', date: '' },
  { id: 19, section: 'meeting', name: 'Reunión con agencia Revenue', area: 'Meet.', status: 'meeting', note: 'Pendiente de confirmar.', date: '' }
];

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate'
};

function json(statusCode, payload) {
  return {
    statusCode,
    headers: JSON_HEADERS,
    body: JSON.stringify(payload)
  };
}

function createSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error('Faltan las variables SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY');
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false
    }
  });
}

function normalizeText(value, maxLength) {
  if (value === null || value === undefined) return '';
  return String(value).trim().slice(0, maxLength);
}

function normalizeId(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new Error('El campo "id" debe ser un entero positivo');
  }
  return num;
}

function isValidISODate(dateStr) {
  if (dateStr === '' || dateStr === null || dateStr === undefined) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;

  const [year, month, day] = dateStr.split('-').map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));

  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

function sanitizeTask(input, index) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error(`La tarea en la posición ${index} no es válida`);
  }

  const id = normalizeId(input.id);
  const section = normalizeText(input.section, 30);
  const name = normalizeText(input.name, 180);
  const area = normalizeText(input.area, 80) || 'MKT';
  const status = normalizeText(input.status, 30);
  const note = normalizeText(input.note, 1500);
  const date = normalizeText(input.date, 10);

  if (!ALLOWED_SECTIONS.includes(section)) {
    throw new Error(`La tarea ${id} tiene una sección inválida`);
  }

  if (!name) {
    throw new Error(`La tarea ${id} debe tener nombre`);
  }

  if (!ALLOWED_STATUS.includes(status)) {
    throw new Error(`La tarea ${id} tiene un estado inválido`);
  }

  if (!isValidISODate(date)) {
    throw new Error(`La tarea ${id} tiene una fecha inválida`);
  }

  return {
    id,
    section,
    name,
    area,
    status,
    note,
    date: date || null
  };
}

function sanitizeTaskList(payload) {
  if (!Array.isArray(payload)) {
    throw new Error('El cuerpo del PUT debe ser un arreglo JSON de tareas');
  }

  const sanitized = payload.map((task, index) => sanitizeTask(task, index));
  const ids = new Set();

  for (const task of sanitized) {
    if (ids.has(task.id)) {
      throw new Error(`El id ${task.id} está duplicado`);
    }
    ids.add(task.id);
  }

  sanitized.sort((a, b) => a.id - b.id);
  return sanitized;
}

function mapRowToClient(row) {
  return {
    id: Number(row.id),
    section: row.section,
    name: row.name,
    area: row.area,
    status: row.status,
    note: row.note || '',
    date: row.date || ''
  };
}

async function fetchTasks(supabase) {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('id, section, name, area, status, note, date')
    .order('id', { ascending: true });

  if (error) {
    throw new Error(`Error consultando tareas: ${error.message}`);
  }

  return (data || []).map(mapRowToClient);
}

async function seedDefaultsIfTableEmpty(supabase) {
  const { count, error } = await supabase
    .from(TABLE_NAME)
    .select('id', { count: 'exact', head: true });

  if (error) {
    throw new Error(`Error verificando tareas: ${error.message}`);
  }

  if ((count || 0) > 0) {
    return;
  }

  const rows = DEFAULT_TASKS.map((task) => ({
    id: task.id,
    section: task.section,
    name: task.name,
    area: task.area,
    status: task.status,
    note: task.note,
    date: task.date || null
  }));

  const { error: insertError } = await supabase
    .from(TABLE_NAME)
    .insert(rows);

  if (insertError) {
    throw new Error(`Error insertando datos iniciales: ${insertError.message}`);
  }
}

async function replaceAllTasks(supabase, tasks) {
  const { error: deleteError } = await supabase
    .from(TABLE_NAME)
    .delete()
    .gte('id', 0);

  if (deleteError) {
    throw new Error(`Error eliminando tareas anteriores: ${deleteError.message}`);
  }

  if (tasks.length > 0) {
    const { error: insertError } = await supabase
      .from(TABLE_NAME)
      .insert(tasks);

    if (insertError) {
      throw new Error(`Error guardando tareas: ${insertError.message}`);
    }
  }
}

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        ...JSON_HEADERS,
        'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      },
      body: ''
    };
  }

  if (!['GET', 'PUT'].includes(event.httpMethod)) {
    return json(405, {
      ok: false,
      error: 'Método no permitido. Usa GET o PUT.'
    });
  }

  let supabase;
  try {
    supabase = createSupabaseAdmin();
  } catch (error) {
    return json(500, {
      ok: false,
      error: error.message
    });
  }

  try {
    if (event.httpMethod === 'GET') {
      await seedDefaultsIfTableEmpty(supabase);
      const tasks = await fetchTasks(supabase);

      return json(200, tasks);
    }

    if (event.httpMethod === 'PUT') {
      let payload;

      try {
        payload = JSON.parse(event.body || '[]');
      } catch {
        return json(400, {
          ok: false,
          error: 'El cuerpo de la petición no es JSON válido'
        });
      }

      const tasks = sanitizeTaskList(payload);
      await replaceAllTasks(supabase, tasks);
      const freshTasks = await fetchTasks(supabase);

      return json(200, {
        ok: true,
        count: freshTasks.length,
        data: freshTasks
      });
    }

    return json(405, {
      ok: false,
      error: 'Método no permitido'
    });
  } catch (error) {
    console.error('[tasks.js]', error);

    return json(500, {
      ok: false,
      error: error.message || 'Error interno del servidor'
    });
  }
};
