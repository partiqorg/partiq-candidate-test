import { useCallback, useEffect, useReducer, useState } from 'react';
import {
  checkInTicketHolder,
  fetchTicketTypes,
  fetchUncheckedTicketHolders,
} from '../lib/scannerApi';
import type { TicketHolder, TicketType } from '../types';

const DEBOUNCE_MS = 300;
const DEFAULT_LIMIT = 50;

export interface ScannerState {
  query: string;
  ticketTypeId: string;
  ticketTypes: TicketType[];
  guests: TicketHolder[];
  loading: boolean;
  error: string | null;
  notice: string | null;
  pendingIds: Set<string>;
  requestSeq: number;
}

export type ScannerAction =
  | { type: 'SET_QUERY'; query: string }
  | { type: 'SET_TICKET_TYPE'; ticketTypeId: string }
  | { type: 'TICKET_TYPES_SUCCESS'; ticketTypes: TicketType[] }
  | { type: 'FETCH_START'; requestSeq: number }
  | { type: 'FETCH_SUCCESS'; requestSeq: number; guests: TicketHolder[] }
  | { type: 'FETCH_ERROR'; requestSeq: number; message: string }
  | { type: 'CHECKIN_REQUEST'; id: string }
  | { type: 'CHECKIN_SUCCESS'; id: string }
  | { type: 'CHECKIN_CONFLICT'; id: string }
  | { type: 'CHECKIN_ERROR'; id: string; message: string }
  | { type: 'DISMISS_NOTICE' };

const initialState: ScannerState = {
  query: '',
  ticketTypeId: '',
  ticketTypes: [],
  guests: [],
  loading: true,
  error: null,
  notice: null,
  pendingIds: new Set<string>(),
  requestSeq: 0,
};

export function scannerReducer(state: ScannerState, action: ScannerAction): ScannerState {
  switch (action.type) {
    case 'SET_QUERY':
      return { ...state, query: action.query, error: null, notice: null };
    case 'SET_TICKET_TYPE':
      return { ...state, ticketTypeId: action.ticketTypeId, error: null, notice: null };
    case 'TICKET_TYPES_SUCCESS':
      return { ...state, ticketTypes: action.ticketTypes };
    case 'FETCH_START':
      return { ...state, loading: true, error: null, requestSeq: action.requestSeq };
    case 'FETCH_SUCCESS':
      if (action.requestSeq !== state.requestSeq) return state;
      return { ...state, loading: false, guests: action.guests, error: null };
    case 'FETCH_ERROR':
      if (action.requestSeq !== state.requestSeq) return state;
      return { ...state, loading: false, error: action.message };
    case 'CHECKIN_REQUEST': {
      const nextPending = new Set(state.pendingIds);
      nextPending.add(action.id);
      return { ...state, pendingIds: nextPending, notice: null };
    }
    case 'CHECKIN_SUCCESS': {
      const nextPending = new Set(state.pendingIds);
      nextPending.delete(action.id);
      return {
        ...state,
        pendingIds: nextPending,
        guests: state.guests.filter((guest) => guest.id !== action.id),
        error: null,
      };
    }
    case 'CHECKIN_CONFLICT': {
      const nextPending = new Set(state.pendingIds);
      nextPending.delete(action.id);
      return {
        ...state,
        pendingIds: nextPending,
        guests: state.guests.filter((guest) => guest.id !== action.id),
        error: null,
        notice: 'Already checked in on another device.',
      };
    }
    case 'CHECKIN_ERROR': {
      const nextPending = new Set(state.pendingIds);
      nextPending.delete(action.id);
      return { ...state, pendingIds: nextPending, error: action.message };
    }
    case 'DISMISS_NOTICE':
      return { ...state, notice: null };
    default:
      return state;
  }
}

export function useScannerApp() {
  const [state, dispatch] = useReducer(scannerReducer, initialState);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchTicketTypes(controller.signal)
      .then((ticketTypes) => dispatch({ type: 'TICKET_TYPES_SUCCESS', ticketTypes }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        dispatch({
          type: 'FETCH_ERROR',
          requestSeq: state.requestSeq,
          message: "Couldn't load ticket types.",
        });
      });

    return () => controller.abort();
    // intentionally once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const requestSeq = state.requestSeq + 1;
    dispatch({ type: 'FETCH_START', requestSeq });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      fetchUncheckedTicketHolders(
        {
          q: state.query,
          ticketTypeId: state.ticketTypeId,
          limit: DEFAULT_LIMIT,
        },
        controller.signal
      )
        .then((guests) => dispatch({ type: 'FETCH_SUCCESS', requestSeq, guests }))
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === 'AbortError') return;
          dispatch({
            type: 'FETCH_ERROR',
            requestSeq,
            message: "Couldn't load guests. Try again.",
          });
        });
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [state.query, state.ticketTypeId, reloadTick]);

  const checkInGuest = useCallback(
    async (ticketHolderId: string) => {
      if (state.pendingIds.has(ticketHolderId)) return;

      dispatch({ type: 'CHECKIN_REQUEST', id: ticketHolderId });
      const result = await checkInTicketHolder(ticketHolderId);

      if (result.ok) {
        dispatch({ type: 'CHECKIN_SUCCESS', id: ticketHolderId });
      } else if (result.status === 409) {
        dispatch({ type: 'CHECKIN_CONFLICT', id: ticketHolderId });
      } else {
        dispatch({ type: 'CHECKIN_ERROR', id: ticketHolderId, message: result.message });
      }
    },
    [state.pendingIds]
  );

  return {
    query: state.query,
    ticketTypeId: state.ticketTypeId,
    ticketTypes: state.ticketTypes,
    guests: state.guests,
    loading: state.loading,
    error: state.error,
    notice: state.notice,
    pendingIds: state.pendingIds,
    setQuery: (query: string) => dispatch({ type: 'SET_QUERY', query }),
    setTicketTypeId: (ticketTypeId: string) => dispatch({ type: 'SET_TICKET_TYPE', ticketTypeId }),
    retry: () => setReloadTick((tick) => tick + 1),
    dismissNotice: () => dispatch({ type: 'DISMISS_NOTICE' }),
    checkInGuest,
  };
}
