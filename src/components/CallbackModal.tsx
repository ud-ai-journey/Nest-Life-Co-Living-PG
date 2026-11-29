import { useEffect, useState } from 'react';
import { PROPERTY_LIST, PROPERTIES, type BranchId } from '../data/nestlife';
import { cleanMobile, isValidMobile, whatsappHref } from '../lib/contact';
import { Modal } from './Modal';
import { FieldError, MobileField, Segmented, TextField } from './FormFields';
import { WhatsAppIcon } from './Icons';

interface Props {
  open: boolean;
  onClose: () => void;
  defaultBranch?: BranchId;
}

export function CallbackModal({ open, onClose, defaultBranch }: Props) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [branch, setBranch] = useState<BranchId>(defaultBranch ?? 'gowlidoddi');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && defaultBranch) setBranch(defaultBranch);
  }, [open, defaultBranch]);

  const submit = () => {
    if (!name.trim()) return setError('Please enter your name.');
    if (!isValidMobile(mobile)) return setError('Please enter a valid 10-digit mobile number.');
    setError('');
    const p = PROPERTIES[branch];
    const msg = `Hi NestLife, please call me back.\n\nName: ${name.trim()}\nMobile: +91 ${cleanMobile(mobile)}\nResidence: ${p.name}`;
    window.open(whatsappHref(p.phone, msg), '_blank', 'noopener');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Request a Callback"
      subtitle="Our team will call you shortly."
      footer={
        <>
          <button type="button" onClick={onClose} className="mac-btn sm:min-w-[96px]">
            Cancel
          </button>
          <button type="button" onClick={submit} className="mac-btn-primary sm:min-w-[160px]">
            <WhatsAppIcon className="w-4 h-4" /> Request Callback
          </button>
        </>
      }
    >
      <div className="space-y-3.5">
        <div className="space-y-2">
          <TextField label="Name" value={name} onChange={setName} placeholder="Full name" autoComplete="name" />
          <MobileField value={mobile} onChange={setMobile} />
        </div>
        <Segmented
          label="Residence"
          value={branch}
          onChange={setBranch}
          options={PROPERTY_LIST.map((p) => ({ id: p.id, label: p.locality }))}
        />
        {error && <FieldError>{error}</FieldError>}
        <p className="text-[12px] text-ink-3">Sends your details to us on WhatsApp.</p>
      </div>
    </Modal>
  );
}
