import { useLocation } from 'react-router'
import { ROUTES as routes, routeTo as links } from '../../../app/router/paths'

export function useAircraftNavigation() {
  const admin = useLocation().pathname.startsWith('/admin/')
  const prefix = admin ? '/admin/aircrafts' : '/management/aircrafts'
  return {
    ROUTES: { ...routes, AIRCRAFTS: prefix, AIRCRAFT_NEW: `${prefix}/new` },
    routeTo: { ...links,
      aircraftDetail: (id: string) => `${prefix}/${encodeURIComponent(id)}`,
      aircraftEdit: (id: string) => `${prefix}/${encodeURIComponent(id)}/edit`,
      aircraftSeats: (id: string) => `${prefix}/${encodeURIComponent(id)}/seats`,
    },
  }
}
