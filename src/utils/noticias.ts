import { getCollection, type CollectionEntry } from "astro:content";

type Noticia = CollectionEntry<"noticias">;

// Las fechas de las noticias se escriben sin hora, así que se tratan en UTC
// para que no se desplacen un día según la zona horaria del servidor.
const formatoDia = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const formatoMes = new Intl.DateTimeFormat("es-ES", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const formatoSoloDia = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  timeZone: "UTC",
});

// Los eventos muestran el día del evento; el resto, el mes de publicación.
// Un evento de varios días del mismo mes sale como "4 y 5 de diciembre de 2026"
// o "4 al 7 de diciembre de 2026".
export function fechaVisible({ data }: Noticia): string {
  if (!data.evento) return formatoMes.format(data.fecha);

  const { fecha, fechaFin } = data.evento;
  if (!fechaFin) return formatoDia.format(fecha);

  if (formatoMes.format(fecha) !== formatoMes.format(fechaFin)) {
    return `${formatoDia.format(fecha)} al ${formatoDia.format(fechaFin)}`;
  }

  const dias = (fechaFin.valueOf() - fecha.valueOf()) / 86_400_000;
  const union = dias === 1 ? "y" : "al";

  return `${formatoSoloDia.format(fecha)} ${union} ${formatoDia.format(fechaFin)}`;
}

export async function getNoticiasOrdenadas(): Promise<Noticia[]> {
  const noticias = await getCollection("noticias");

  // Orden cronológico, de la más reciente a la más antigua: los eventos por la
  // fecha del evento y el resto de noticias por la fecha de publicación.
  const fechaOrden = ({ data }: Noticia) => (data.evento?.fecha ?? data.fecha).valueOf();

  return noticias.sort((a, b) => fechaOrden(b) - fechaOrden(a));
}

function iso(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}

// Último día del evento en formato AAAA-MM-DD: a partir de él se da por terminado.
export function fechaEventoIso({ data }: Noticia): string | undefined {
  const evento = data.evento;
  return evento && iso(evento.fechaFin ?? evento.fecha);
}

// Primer y último día, para los datos estructurados de Google.
export function fechasEventoIso({ data }: Noticia) {
  const evento = data.evento;
  return {
    inicio: evento && iso(evento.fecha),
    fin: evento?.fechaFin && iso(evento.fechaFin),
  };
}

// El evento más cercano que todavía no ha pasado (en el momento de generar la web).
export async function getProximoEvento(): Promise<Noticia | undefined> {
  const hoy = new Date().toISOString().slice(0, 10);
  const noticias = await getCollection("noticias");

  return noticias
    .filter((noticia) => (fechaEventoIso(noticia) ?? "") >= hoy)
    .sort((a, b) => a.data.evento!.fecha.valueOf() - b.data.evento!.fecha.valueOf())[0];
}
