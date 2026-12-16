import './SidebarToggleBackdrop.css';

/**
 * Scrim and close button for the off-canvas sidebar on tablet.
 *
 * Mirrors production's `.sidebar-toggle-backdrop`. The sidebar itself is the
 * one and only `.sidebar-container` — it slides in via `.open` rather than
 * being rendered a second time inside an overlay.
 */
export function SidebarToggleBackdrop({
  isOpen,
  onClose,
  closeLabel,
}: {
  isOpen: boolean;
  onClose: () => void;
  closeLabel: string;
}) {
  return (
    <div
      className={`sidebar-toggle-backdrop${isOpen ? ' in' : ''}`}
      onClick={onClose}
      aria-hidden={!isOpen}
    >
      <button type="button" className="close" onClick={onClose} aria-label={closeLabel}>
        <svg aria-hidden="true" focusable="false" role="none" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
          <path d="m12 13.414-7.293 7.293-1.414-1.414L10.586 12 3.293 4.707l1.414-1.414L12 10.586l7.293-7.293 1.414 1.414L13.414 12l7.293 7.293-1.414 1.414z" />
        </svg>
      </button>
    </div>
  );
}
