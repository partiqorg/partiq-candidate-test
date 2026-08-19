export interface Party {
  id: string;
  name: string;
  date: string;
  venue: {
    name: string;
    address: string;
  };
  ticketTypes: TicketType[];
  totalCapacity: number;
}

export interface TicketType {
  id: string;
  name: string;
  color: string;
  count: number;
}

export interface TicketTypeStats {
  ticketTypeId: string;
  ticketTypeName: string;
  ticketTypeColor: string;
  total: number;
  checkedIn: number;
  remaining: number;
}

export interface CheckInStats {
  totalTickets: number;
  checkedIn: number;
  remaining: number;
  byTicketType: TicketTypeStats[];
}

export interface CheckInEvent {
  id: string;
  ticketHolderId: string;
  ticketHolderName: string;
  ticketTypeId: string;
  ticketTypeName: string;
  ticketTypeColor: string;
  timestamp: string;
}

export type AppRoute = 'dashboard' | 'scanner';

export interface TicketHolder {
  id: string;
  name: string;
  email: string;
  ticketTypeId: string;
  ticketTypeName: string;
  ticketTypeColor: string;
  checkedIn: boolean;
  checkInTime: string | null;
  ticketCode: string;
}

export interface TicketHoldersResponse {
  ticketHolders: TicketHolder[];
}
