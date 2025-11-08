import React, { useState, useRef, useEffect } from 'react';

interface CommentMenuProps {
 onEdit: () => void;
 onDelete: () => void;
}

export default function CommentMenu({ onEdit, onDelete }: CommentMenuProps) {
 const [open, setOpen] = useState(false);
 const menuRef = useRef<HTMLDivElement>(null);

 useEffect(() => {
  function handleClickOutside(event: MouseEvent) {
   if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
    setOpen(false);
   }
  }
  if (open) {
   document.addEventListener('mousedown', handleClickOutside);
  } else {
   document.removeEventListener('mousedown', handleClickOutside);
  }
  return () => document.removeEventListener('mousedown', handleClickOutside);
 }, [open]);

 return (
  <>
   <button
    aria-label="Comment options"
    onClick={() => setOpen((v) => !v)}
    style={{
     position: 'absolute',
     top: 8,
     right: 8,
     background: 'none',
     border: 'none',
     padding: 0,
     cursor: 'pointer',
     fontSize: '1.08rem',
     color: '#b6b1b1',
     lineHeight: 1,
     width: 24,
     height: 24,
     display: 'flex',
     alignItems: 'center',
     justifyContent: 'center',
     outline: 'none',
    }}
    onMouseDown={e => { e.currentTarget.style.border = 'none'; e.currentTarget.style.background = 'none'; }}
    onMouseUp={e => { e.currentTarget.style.border = 'none'; e.currentTarget.style.background = 'none'; }}
    onFocus={e => { e.currentTarget.style.border = 'none'; e.currentTarget.style.background = 'none'; }}
   >
    <span style={{ display: 'inline-block', fontWeight: 700, fontSize: '1.25em' }}>⋮</span>
   </button>
   {open && (
    <div
     ref={menuRef}
     style={{
      position: 'absolute',
      top: '1.3rem',
      right: 0,
      background: 'rgba(28,28,28,0.98)',
      borderRadius: '5px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.13)',
      minWidth: '82px',
      padding: '0.08rem 0',
      zIndex: 100,
      border: '1px solid rgba(80,80,80,0.13)',
     }}
    >
     <button
      onClick={() => { setOpen(false); onEdit(); }}
      style={{
       width: '100%',
       background: 'none',
       border: 'none',
       color: '#e0e0e0',
       padding: '0.32rem 0.85rem',
       textAlign: 'left',
       fontSize: '0.93rem',
       cursor: 'pointer',
       borderBottom: '1px solid rgba(255,255,255,0.04)',
       transition: 'background 0.12s',
       borderRadius: 0,
       minHeight: 0,
       outline: 'none',
       boxShadow: 'none',
      }}
      onMouseOver={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')}
      onMouseOut={e => (e.currentTarget.style.background = 'none')}
      onFocus={e => { e.currentTarget.style.outline = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
      onMouseDown={e => { e.currentTarget.style.outline = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
      onMouseUp={e => { e.currentTarget.style.outline = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
     >Edit</button>
     <button
      onClick={() => { setOpen(false); onDelete(); }}
      style={{
       width: '100%',
       background: 'none',
       border: 'none',
       color: '#9e1a2eff',
       padding: '0.32rem 0.85rem',
       textAlign: 'left',
       fontSize: '0.93rem',
       cursor: 'pointer',
       transition: 'background 0.12s',
       borderRadius: 0,
       minHeight: 0,
       outline: 'none',
       boxShadow: 'none',
      }}
      onMouseOver={e => (e.currentTarget.style.background = 'rgba(255,107,129,0.08)')}
      onMouseOut={e => (e.currentTarget.style.background = 'none')}
      onFocus={e => { e.currentTarget.style.outline = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
      onMouseDown={e => { e.currentTarget.style.outline = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
      onMouseUp={e => { e.currentTarget.style.outline = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
     >Delete</button>
    </div>
   )}
  </>
 );
}