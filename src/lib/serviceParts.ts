import type { ServicePart } from '../types/maintenance'

function part(id: string, name: string): ServicePart {
  return { id, name, isCustom: false }
}

// Ready-made list of parts and tasks. Users can add their own on top of this.
export const defaultServiceParts: ServicePart[] = [
  part('engine-oil', 'Motorový olej'),
  part('oil-filter', 'Olejový filtr'),
  part('air-filter', 'Vzduchový filtr'),
  part('cabin-filter', 'Kabinový (pylový) filtr'),
  part('fuel-filter', 'Palivový filtr'),
  part('spark-plugs', 'Zapalovací svíčky'),
  part('brake-pads-front', 'Brzdové destičky přední'),
  part('brake-pads-rear', 'Brzdové destičky zadní'),
  part('brake-discs-front', 'Brzdové kotouče přední'),
  part('brake-discs-rear', 'Brzdové kotouče zadní'),
  part('brake-fluid', 'Brzdová kapalina'),
  part('timing-belt', 'Rozvody'),
  part('coolant', 'Chladicí kapalina'),
  part('gearbox-oil', 'Olej v převodovce'),
  part('battery', 'Autobaterie'),
  part('tyres', 'Pneumatiky'),
  part('wiper-blades', 'Stěrače'),
]