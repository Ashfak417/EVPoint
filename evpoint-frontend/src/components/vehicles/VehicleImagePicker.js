'use client';

import { useRef } from 'react';
import { MdImage, MdClose } from 'react-icons/md';

/**
 * VehicleImagePicker
 * Custom file picker (mock only) to avoid default browser file input UI.
 */
export default function VehicleImagePicker({ id, label, helper, fileName, onPick, onClear }) {
  const inputRef = useRef(null);

  return (
    <div className="mv-field">
      <label className="mv-label" htmlFor={id}>{label}</label>
      {helper ? <div className="mv-help">{helper}</div> : null}

      <div className="mv-file">
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/*"
          className="mv-file-input"
          onChange={(e) => {
            const file = e.target.files?.[0];
            onPick(file ? file.name : null);
          }}
        />

        <button
          type="button"
          className="mv-file-btn"
          onClick={() => inputRef.current?.click()}
        >
          <MdImage style={{ fontSize: '1.15rem' }} />
          Choose Image
        </button>

        <div className={`mv-file-name${fileName ? '' : ' empty'}`} aria-live="polite">
          {fileName ? fileName : 'No image selected'}
        </div>

        {fileName ? (
          <button
            type="button"
            className="mv-file-clear"
            onClick={() => {
              onClear();
              if (inputRef.current) inputRef.current.value = '';
            }}
            aria-label="Remove selected image"
          >
            <MdClose style={{ fontSize: '1.1rem' }} />
          </button>
        ) : null}
      </div>
    </div>
  );
}
