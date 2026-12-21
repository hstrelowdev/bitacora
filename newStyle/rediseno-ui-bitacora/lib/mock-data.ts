import { HOY, sumarDias } from './format'
import type {
  Empleo,
  Empresa,
  Estado,
  EventoHistorial,
  Prioridad,
  Rubro,
  Solicitud,
  Usuario,
} from './types'

export const USUARIO_ACTUAL_ID = 'u1'

export const usuariosIniciales: Usuario[] = [
  { id: 'u1', nombre: 'Carlos González', email: 'carlos.gonzalez@bitacora.cl', rol: 'Administrador', activo: true },
  { id: 'u2', nombre: 'María López', email: 'maria.lopez@bitacora.cl', rol: 'Gestor', activo: true },
  { id: 'u3', nombre: 'Pedro Martínez', email: 'pedro.martinez@bitacora.cl', rol: 'Gestor', activo: true },
  { id: 'u4', nombre: 'Camila Rojas', email: 'camila.rojas@bitacora.cl', rol: 'Gestor', activo: true },
  { id: 'u5', nombre: 'Javier Muñoz', email: 'javier.munoz@bitacora.cl', rol: 'Administrador', activo: true },
  { id: 'u6', nombre: 'Francisca Soto', email: 'francisca.soto@bitacora.cl', rol: 'Gestor', activo: false },
  { id: 'u7', nombre: 'Diego Fuentes', email: 'diego.fuentes@bitacora.cl', rol: 'Gestor', activo: true },
]

export const rubrosIniciales: Rubro[] = [
  { id: 'r1', nombre: 'Minería', descripcion: 'Faenas, plantas de procesamiento y operaciones mineras.' },
  { id: 'r2', nombre: 'Construcción', descripcion: 'Obras civiles, edificación e inmobiliarias.' },
  { id: 'r3', nombre: 'Retail', descripcion: 'Tiendas, centros comerciales y distribución.' },
  { id: 'r4', nombre: 'Salud', descripcion: 'Clínicas, centros médicos y pabellones.' },
  { id: 'r5', nombre: 'Energía', descripcion: 'Generación, transmisión y subestaciones eléctricas.' },
  { id: 'r6', nombre: 'Logística', descripcion: 'Transporte, bodegaje y centros de distribución.' },
]

export const empresasIniciales: Empresa[] = [
  { id: 'e1', nombre: 'Minera Andes del Norte SpA', rut: '76.123.456-7', rubroId: 'r1' },
  { id: 'e2', nombre: 'Constructora Pacífico Sur Ltda.', rut: '77.845.210-3', rubroId: 'r2' },
  { id: 'e3', nombre: 'Comercial Santa Elena S.A.', rut: '96.512.880-K', rubroId: 'r3' },
  { id: 'e4', nombre: 'Clínica Los Aromos', rut: '78.334.119-5', rubroId: 'r4' },
  { id: 'e5', nombre: 'Energía Austral SpA', rut: '76.990.402-1', rubroId: 'r5' },
  { id: 'e6', nombre: 'Transportes Cordillera Ltda.', rut: '77.201.665-8', rubroId: 'r6' },
  { id: 'e7', nombre: 'Inmobiliaria Bío Bío', rut: '76.448.073-2', rubroId: 'r2' },
]

export const empleosIniciales: Empleo[] = [
  { id: 'j1', nombre: 'Faena Sierra Gorda', empresaId: 'e1' },
  { id: 'j2', nombre: 'Planta concentradora Antofagasta', empresaId: 'e1' },
  { id: 'j3', nombre: 'Edificio Costanera Viña del Mar', empresaId: 'e2' },
  { id: 'j4', nombre: 'Obra Hospital Rancagua', empresaId: 'e2' },
  { id: 'j5', nombre: 'Tienda Mall Plaza Oeste', empresaId: 'e3' },
  { id: 'j6', nombre: 'Centro de distribución Lo Aguirre', empresaId: 'e3' },
  { id: 'j7', nombre: 'Sede Providencia', empresaId: 'e4' },
  { id: 'j8', nombre: 'Pabellones Las Condes', empresaId: 'e4' },
  { id: 'j9', nombre: 'Subestación Puerto Montt', empresaId: 'e5' },
  { id: 'j10', nombre: 'Parque eólico Chiloé', empresaId: 'e5' },
  { id: 'j11', nombre: 'Bodega Quilicura', empresaId: 'e6' },
  { id: 'j12', nombre: 'Torre Concepción Centro', empresaId: 'e7' },
]

const titulos: [string, string][] = [
  ['Reparación de equipo de climatización', 'El equipo de aire acondicionado de la sala de control presenta fallas intermitentes y no mantiene la temperatura configurada.'],
  ['Instalación de puntos de red', 'Se requieren 8 puntos de red Cat6 en la nueva oficina de supervisión, incluyendo certificación.'],
  ['Mantención preventiva de maquinaria', 'Programar mantención preventiva trimestral de la línea de correas transportadoras.'],
  ['Actualización de documentación técnica', 'Actualizar planos as-built y fichas técnicas de los tableros eléctricos tras la última modificación.'],
  ['Revisión de instalaciones eléctricas', 'Inspección de tableros y circuitos en el segundo piso por cortes de energía recurrentes.'],
  ['Habilitación de puesto de trabajo', 'Habilitar escritorio, equipo y accesos para nuevo ingeniero de terreno.'],
  ['Cambio de luminarias en bodega', 'Reemplazar luminarias fluorescentes por tecnología LED en el sector de almacenamiento.'],
  ['Reparación de portón automático', 'El portón de acceso vehicular no responde al control remoto desde el lunes.'],
  ['Calibración de sensores de temperatura', 'Calibrar los sensores de las cámaras de frío según el protocolo vigente.'],
  ['Instalación de cámaras de seguridad', 'Instalar 4 cámaras IP en el perímetro norte y configurarlas en el NVR existente.'],
  ['Revisión de sistema contra incendios', 'Revisión anual de red húmeda, extintores y paneles de detección.'],
  ['Reparación de filtración en cubierta', 'Se detecta filtración de agua sobre la sala de reuniones tras las últimas lluvias.'],
  ['Mantención de grupo electrógeno', 'Cambio de aceite, filtros y prueba con carga del generador de respaldo.'],
  ['Configuración de impresora de red', 'Configurar impresora multifuncional y asignar permisos al equipo administrativo.'],
  ['Reemplazo de bomba de agua', 'La bomba del estanque de agua potable presenta ruido y baja presión.'],
  ['Pintura de señalética de seguridad', 'Repintar demarcación de vías peatonales y zonas de seguridad en patio de maniobras.'],
  ['Revisión de ascensor de carga', 'El ascensor de carga se detiene entre pisos. Coordinar visita técnica.'],
  ['Instalación de enchufes industriales', 'Instalar 3 enchufes trifásicos para nuevas herramientas del taller.'],
  ['Mantención de cámaras de frío', 'Limpieza de condensadores y revisión de gas refrigerante.'],
  ['Habilitación de sala de capacitación', 'Equipar sala con proyector, sillas y conexión de red para inducciones.'],
  ['Reparación de puertas de emergencia', 'Barras antipánico de dos puertas de emergencia no cierran correctamente.'],
  ['Actualización de software de control', 'Actualizar firmware del PLC de la línea de envasado a la versión recomendada.'],
  ['Revisión de sistema de ventilación', 'Ruido excesivo en extractores del subterráneo. Revisar rodamientos.'],
  ['Cambio de cerraduras en oficinas', 'Reemplazar cerraduras de 6 oficinas por sistema de llave maestra.'],
  ['Mantención de transformador', 'Mantención predictiva con termografía del transformador principal.'],
  ['Instalación de dispensadores de agua', 'Instalar 2 dispensadores en comedor y sala de descanso.'],
  ['Reparación de piso industrial', 'Fisuras en piso de hormigón del pasillo principal de despacho.'],
  ['Revisión de red de aire comprimido', 'Detectar y reparar fugas en la red de aire comprimido del taller.'],
  ['Habilitación de baños para personal', 'Habilitar módulo sanitario adicional para cuadrilla de turno noche.'],
  ['Reemplazo de UPS en sala de servidores', 'La UPS actual no supera la prueba de autonomía. Evaluar reemplazo.'],
  ['Mantención de montacargas', 'Revisión de frenos, mástil y batería del montacargas eléctrico.'],
  ['Revisión de tablero de bombas', 'Falla en el variador de frecuencia del tablero de bombas de riego.'],
]

const solicitantes = [
  'Andrea Vergara',
  'Rodrigo Pizarro',
  'Valentina Castro',
  'Matías Herrera',
  'Constanza Araya',
  'Felipe Navarro',
  'Daniela Morales',
  'Sebastián Reyes',
  'Ignacia Espinoza',
  'Tomás Carrasco',
]

const ESTADO_SEQ = 'EPPPEPTPEPTPETPTTEPTTPETTPTETPET'
const estadoPorLetra: Record<string, Estado> = { P: 'pendiente', E: 'en_proceso', T: 'terminada' }
const prioridadSeq: Prioridad[] = ['alta', 'media', 'baja']
const responsables = ['u2', 'u3', 'u4', 'u1', 'u5', 'u7']

function hora(k: number) {
  const h = 8 + ((k * 3) % 9)
  const m = (k * 17) % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function construirDatos() {
  const solicitudes: Solicitud[] = []
  const historial: EventoHistorial[] = []
  const total = titulos.length

  titulos.forEach(([titulo, descripcion], k) => {
    const id = total - k
    const estado = estadoPorLetra[ESTADO_SEQ[k]]
    const fecha = sumarDias(HOY, -Math.floor(k * 1.6))
    const prioridad = k === 0 ? 'alta' : prioridadSeq[(k * 5) % 3]
    const asignadoId =
      k === 0
        ? 'u2'
        : estado === 'pendiente' && k % 3 === 0
          ? undefined
          : estado === 'pendiente' && k % 2 === 1
            ? undefined
            : responsables[k % responsables.length]
    let fechaCierre: string | undefined
    if (estado === 'terminada') {
      const cierre = sumarDias(fecha, 1 + (k % 4))
      fechaCierre = cierre > HOY ? HOY : cierre
    }

    solicitudes.push({
      id,
      fecha,
      titulo,
      descripcion,
      empleoId: empleosIniciales[k % empleosIniciales.length].id,
      solicitante: solicitantes[k % solicitantes.length],
      prioridad,
      estado,
      fechaCierre,
      asignadoId,
    })

    const base = { solicitudId: id, solicitudTitulo: titulo }
    if (k === 0) {
      historial.push(
        { ...base, id: `h${id}-1`, usuarioId: 'u1', fecha: `${fecha}T09:30`, accion: 'creo' },
        { ...base, id: `h${id}-2`, usuarioId: 'u1', fecha: `${fecha}T09:42`, accion: 'cambio', campo: 'asignadoId', anterior: '', nuevo: 'u2' },
        { ...base, id: `h${id}-3`, usuarioId: 'u2', fecha: `${fecha}T11:15`, accion: 'cambio', campo: 'estado', anterior: 'pendiente', nuevo: 'en_proceso' },
        { ...base, id: `h${id}-4`, usuarioId: 'u3', fecha: `${fecha}T12:40`, accion: 'cambio', campo: 'prioridad', anterior: 'media', nuevo: 'alta' },
      )
      return
    }

    const creador = k % 2 === 0 ? 'u1' : 'u2'
    historial.push({ ...base, id: `h${id}-1`, usuarioId: creador, fecha: `${fecha}T${hora(k)}`, accion: 'creo' })
    if (asignadoId) {
      historial.push({
        ...base,
        id: `h${id}-2`,
        usuarioId: creador,
        fecha: `${fecha}T${hora(k + 1)}`,
        accion: 'cambio',
        campo: 'asignadoId',
        anterior: '',
        nuevo: asignadoId,
      })
    }
    if (estado !== 'pendiente') {
      historial.push({
        ...base,
        id: `h${id}-3`,
        usuarioId: asignadoId ?? creador,
        fecha: `${sumarDias(fecha, 1 > (k % 3) ? 0 : 1)}T${hora(k + 2)}`,
        accion: 'cambio',
        campo: 'estado',
        anterior: 'pendiente',
        nuevo: 'en_proceso',
      })
    }
    if (k % 5 === 0) {
      historial.push({
        ...base,
        id: `h${id}-4`,
        usuarioId: 'u3',
        fecha: `${sumarDias(fecha, 1)}T${hora(k + 3)}`,
        accion: 'cambio',
        campo: 'prioridad',
        anterior: prioridad === 'alta' ? 'media' : 'alta',
        nuevo: prioridad,
      })
    }
    if (estado === 'terminada' && fechaCierre) {
      historial.push({
        ...base,
        id: `h${id}-5`,
        usuarioId: asignadoId ?? creador,
        fecha: `${fechaCierre}T${hora(k + 4)}`,
        accion: 'cambio',
        campo: 'estado',
        anterior: 'en_proceso',
        nuevo: 'terminada',
      })
    }
  })

  return { solicitudes, historial }
}

const datos = construirDatos()
export const solicitudesIniciales = datos.solicitudes
export const historialInicial = datos.historial
