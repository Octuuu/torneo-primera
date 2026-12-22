// ============================================================
// Database types for the basketball league
// ============================================================

export interface LigaInfo {
  id: string;
  nombre: string;
  temporada: string;
  descripcion: string;
  sede: string;
  reglamento_resumen: string;
  logo_url: string | null;
}

export interface Equipo {
  id: string;
  nombre: string;
  nombre_corto: string;
  ciudad: string;
  entrenador: string;
  escudo_url: string | null;
  color_primario: string | null;
  activo: boolean;
}

export interface Jugador {
  id: string;
  equipo_id: string;
  nombre: string;
  apellido: string;
  dorsal: number;
  posicion: string;
  altura_cm: number;
  foto_url: string | null;
  activo: boolean;
}

export interface Partido {
  id: string;
  jornada: number;
  equipo_local_id: string;
  equipo_visitante_id: string;
  fecha_hora: string;
  cancha: string | null;
  estado: 'programado' | 'en_vivo' | 'finalizado' | 'suspendido';
  puntos_local: number;
  puntos_visitante: number;
  cuarto_actual: number | null;
  reloj_corriendo: boolean;
  tiempo_restante_seg: number | null;
  reloj_actualizado_at: string | null;
  faltas_equipo_local: number;
  faltas_equipo_visitante: number;
}

/** Partido with nested team objects (after join) */
export interface PartidoConEquipos extends Partido {
  equipo_local: Equipo;
  equipo_visitante: Equipo;
}

export interface EventoPartido {
  id: string;
  partido_id: string;
  equipo_id: string;
  jugador_id: string | null;
  cuarto: number;
  segundo_juego: number;
  tipo_evento: string;
  valor_puntos: number | null;
  anulado: boolean;
}

export interface EventoConDetalles extends EventoPartido {
  equipo: Pick<Equipo, 'nombre' | 'nombre_corto'>;
  jugador: Pick<Jugador, 'nombre' | 'apellido' | 'dorsal'> | null;
}

// ============================================================
// View types
// ============================================================

export interface Clasificacion {
  equipo_id: string;
  nombre: string;
  nombre_corto: string;
  escudo_url: string | null;
  pj: number;
  pg: number;
  pp: number;
  pf: number;
  pc: number;
  dif: number;
  pts: number;
}

export interface EstadisticaJugador {
  jugador_id: string;
  nombre: string;
  apellido: string;
  dorsal: number;
  posicion: string;
  equipo_id: string;
  equipo_nombre: string;
  equipo_corto: string;
  partidos_jugados: number;
  puntos_totales: number;
  rebotes_totales: number;
  asistencias_totales: number;
  robos_totales: number;
  tapones_totales: number;
  faltas_totales: number;
  triples_anotados: number;
  ppg: number;
  rpg: number;
  apg: number;
}
