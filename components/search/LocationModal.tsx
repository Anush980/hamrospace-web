'use client';
import { Modal } from '../ui/Modal';
import { PlaceInput } from './PlaceInput';
import type { StoredLocation } from '@/lib/search';

export function LocationModal({ open, onClose, onSelect, initial }: { open: boolean; onClose: () => void; onSelect: (l: StoredLocation) => void; initial?: string }) {
  return (
    <Modal open={open} onClose={onClose} title="Choose where to search">
      <PlaceInput autoFocus initial={initial} onSelect={(l) => { onSelect(l); onClose(); }} />
    </Modal>
  );
}
