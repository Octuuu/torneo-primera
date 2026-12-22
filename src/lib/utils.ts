/** Format a date string into a readable format */
export function formatFecha(fecha: string): string {
  return new Date(fecha).toLocaleDateString('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Badge colors for match states */
export function estadoColor(estado: string): string {
  switch (estado) {
    case 'en_vivo':
      return 'bg-red-100 text-red-800';
    case 'programado':
      return 'bg-blue-100 text-blue-800';
    case 'finalizado':
      return 'bg-gray-100 text-gray-700';
    case 'suspendido':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-gray-100 text-gray-700';
  }
}

/** Human-readable labels for match states */
export function estadoLabel(estado: string): string {
  switch (estado) {
    case 'en_vivo':
      return 'En vivo';
    case 'programado':
      return 'Programado';
    case 'finalizado':
      return 'Finalizado';
    case 'suspendido':
      return 'Suspendido';
    default:
      return estado;
  }
}

/** Format height from cm */
export function formatAltura(cm: number): string {
  const m = Math.floor(cm / 100);
  const rest = cm % 100;
  return `${m}.${rest.toString().padStart(2, '0')} m`;
}

/** Format event type into readable label */
export function tipoEventoLabel(tipo: string): string {
  const labels: Record<string, string> = {
    canasta_2: 'Canasta (2pts)',
    canasta_3: 'Triple (3pts)',
    tiro_libre: 'Tiro libre (1pt)',
    rebote: 'Rebote',
    asistencia: 'Asistencia',
    robo: 'Robo',
    tapon: 'Tapón',
    falta: 'Falta',
    perdida: 'Pérdida',
  };
  return labels[tipo] || tipo;
}
