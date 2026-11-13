// Se usa en el navegador: la web es estática y no se vuelve a generar cada día,
// así que es aquí donde se comprueba si un evento ya ha pasado.
// Se da por terminado a las 7:00 del día siguiente (hora peninsular).
export function eventoTerminado(fecha: string): boolean {
  const fin = new Date(`${fecha}T07:00:00+02:00`);
  fin.setDate(fin.getDate() + 1);

  return Date.now() > fin.valueOf();
}
