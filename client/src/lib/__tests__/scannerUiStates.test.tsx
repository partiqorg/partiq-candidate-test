import '@testing-library/jest-dom/vitest';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import ScannerGuestList from '../../components/ScannerGuestList';

describe('ScannerGuestList states', () => {
  it('shows all checked in state when no guests and no query/filter', () => {
    render(
      <ScannerGuestList
        guests={[]}
        loading={false}
        error={null}
        query=""
        ticketTypeId=""
        pendingIds={new Set()}
        onCheckIn={() => {}}
      />
    );

    expect(screen.getByText('All guests checked in')).toBeInTheDocument();
  });
});
