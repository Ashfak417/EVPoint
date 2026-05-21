'use client';

import { useEffect, useMemo, useState } from 'react';
import { MdClose } from 'react-icons/md';
import VehicleDropdown from './VehicleDropdown';

const BRAND_OPTIONS = ['BYD', 'Tesla', 'Nissan', 'MG', 'Hyundai', 'BMW', 'Mercedes-Benz', 'Kia', 'Audi', 'Other'];
const COLOR_OPTIONS = ['White', 'Black', 'Grey', 'Blue', 'Red', 'Silver'];
const CONNECTOR_OPTIONS = ['CCS1', 'CCS2', 'CHAdeMO', 'Tesla Plug', 'Type 2 / Mennekes', 'J1772'];
const POWER_OPTIONS = ['7 kW', '22 kW', '50 kW', '100 kW', '150 kW'];
const YEAR_OPTIONS = Array.from({ length: 9 }, (_, index) => 2018 + index);

const toOptions = (values) => values.map((value) => ({ value, label: String(value) }));

function normalizeVehiclePayload(draft) {
  return {
    brand: draft.brand,
    model: draft.model.trim(),
    year: Number(draft.year),
    plateNumber: draft.plateNumber.trim().toUpperCase(),
    color: draft.color,
    batteryCapacity: draft.batteryCapacity.trim(),
    connectorTypes: draft.connectorTypes,
    maxPower: draft.maxPower.trim(),
    nickname: draft.nickname.trim(),
    isDefault: !!draft.isDefault,
    imageUrl: draft.imageUrl.trim() || null,
  };
}

export default function VehicleFormModal({ open, mode, initialVehicle, onClose, onSave }) {
  const [draft, setDraft] = useState({
    brand: '',
    model: '',
    year: '',
    plateNumber: '',
    color: 'White',
    batteryCapacity: '',
    connectorTypes: [],
    maxPower: '50 kW',
    nickname: '',
    isDefault: false,
    imageUrl: '',
  });
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState({});

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', onKeyDown);

    if (mode === 'edit' && initialVehicle) {
      setDraft({
        brand: initialVehicle.brand || '',
        model: initialVehicle.model || '',
        year: initialVehicle.year || '',
        plateNumber: initialVehicle.plateNumber || '',
        color: initialVehicle.color || 'White',
        batteryCapacity: initialVehicle.batteryCapacity || '',
        connectorTypes: initialVehicle.connectorTypes || [],
        maxPower: initialVehicle.maxPower || '50 kW',
        nickname: initialVehicle.nickname || '',
        isDefault: !!initialVehicle.isDefault,
        imageUrl: initialVehicle.imageUrl || '',
      });
    } else {
      setDraft({
        brand: '',
        model: '',
        year: '',
        plateNumber: '',
        color: 'White',
        batteryCapacity: '',
        connectorTypes: [],
        maxPower: '50 kW',
        nickname: '',
        isDefault: false,
        imageUrl: '',
      });
    }

    setTouched({});
    setLoading(false);
    setServerError('');
    setServerFieldErrors({});

    window.setTimeout(() => {
      document.getElementById('mv-brand')?.focus();
    }, 0);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, mode, initialVehicle, onClose]);

  const errors = useMemo(() => {
    const next = {};
    if (!draft.brand) next.brand = 'Brand is required.';
    if (!draft.model.trim()) next.model = 'Model is required.';
    if (!draft.year) next.year = 'Manufacturing year is required.';
    if (!draft.plateNumber.trim()) next.plateNumber = 'Registration number is required.';
    if (!draft.batteryCapacity.trim()) next.batteryCapacity = 'Battery capacity is required.';
    if (!draft.maxPower.trim()) next.maxPower = 'Max charging power is required.';
    if (!draft.connectorTypes || draft.connectorTypes.length === 0) next.connectorTypes = 'Select at least one connector type.';
    return next;
  }, [draft]);

  const isValid = Object.keys(errors).length === 0;

  const getError = (key) => {
    if (serverFieldErrors[key]) {
      return serverFieldErrors[key];
    }

    if (touched[key] && errors[key]) {
      return errors[key];
    }

    return '';
  };

  const setField = (key, value) => {
    setDraft((prev) => ({ ...prev, [key]: value }));

    if (serverError) {
      setServerError('');
    }

    if (serverFieldErrors[key]) {
      setServerFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const toggleConnector = (type) => {
    setDraft((prev) => {
      const exists = prev.connectorTypes.includes(type);
      return {
        ...prev,
        connectorTypes: exists
          ? prev.connectorTypes.filter((value) => value !== type)
          : [...prev.connectorTypes, type],
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setTouched({
      brand: true,
      model: true,
      year: true,
      plateNumber: true,
      batteryCapacity: true,
      maxPower: true,
      connectorTypes: true,
    });

    if (!isValid || loading) {
      return;
    }

    setLoading(true);
    setServerError('');
    setServerFieldErrors({});

    try {
      await onSave(normalizeVehiclePayload(draft));
      onClose();
    } catch (error) {
      setServerError(error?.data?.message || 'Unable to save this vehicle right now.');
      setServerFieldErrors(error?.data?.errors || {});
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="mv-overlay" onClick={onClose} role="presentation">
      <aside
        className="mv-drawer"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'edit' ? 'Edit vehicle' : 'Add new vehicle'}
      >
        <div className="mv-drawer-header">
          <div>
            <h2 className="mv-drawer-title">{mode === 'edit' ? 'Edit Vehicle' : 'Add New Vehicle'}</h2>
            <p className="mv-drawer-subtitle">
              {mode === 'edit'
                ? 'Update your EV details to keep bookings fast and accurate.'
                : 'Add your EV once and keep it ready for booking, reservations, and charging preferences.'}
            </p>
          </div>
          <button type="button" className="mv-icon-close" onClick={onClose} aria-label="Close">
            <MdClose style={{ fontSize: '1.25rem' }} />
          </button>
        </div>

        <form className="mv-form" onSubmit={handleSubmit}>
          <div className="mv-drawer-body">
            {serverError ? (
              <div className="mv-alert" role="alert">
                {serverError}
              </div>
            ) : null}

            <VehicleDropdown
              id="mv-brand"
              label="Vehicle Brand"
              value={draft.brand}
              onChange={(value) => setField('brand', value)}
              onTouched={() => setTouched((prev) => ({ ...prev, brand: true }))}
              options={toOptions(BRAND_OPTIONS)}
              placeholder="Select brand..."
              error={getError('brand')}
            />

            <div className="mv-field">
              <label className="mv-label" htmlFor="mv-model">Vehicle Model</label>
              <input
                id="mv-model"
                className={`mv-input${getError('model') ? ' error' : ''}`}
                value={draft.model}
                onChange={(event) => setField('model', event.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, model: true }))}
                placeholder="e.g. Atto 3, Model 3, Ioniq 5"
                required
              />
              {getError('model') && <div className="mv-error" role="alert">{getError('model')}</div>}
            </div>

            <div className="mv-grid-2">
              <VehicleDropdown
                id="mv-year"
                label="Manufacturing Year"
                value={draft.year}
                onChange={(value) => setField('year', value)}
                onTouched={() => setTouched((prev) => ({ ...prev, year: true }))}
                options={toOptions(YEAR_OPTIONS)}
                placeholder="Select year..."
                error={getError('year')}
              />

              <div className="mv-field">
                <label className="mv-label" htmlFor="mv-plate">Vehicle Registration Number</label>
                <input
                  id="mv-plate"
                  className={`mv-input${getError('plateNumber') ? ' error' : ''}`}
                  value={draft.plateNumber}
                  onChange={(event) => setField('plateNumber', event.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, plateNumber: true }))}
                  placeholder="e.g. CAA-1234"
                  required
                />
                {getError('plateNumber') && <div className="mv-error" role="alert">{getError('plateNumber')}</div>}
              </div>
            </div>

            <div className="mv-grid-2">
              <VehicleDropdown
                id="mv-color"
                label="Vehicle Color"
                value={draft.color}
                onChange={(value) => setField('color', value)}
                onTouched={() => setTouched((prev) => ({ ...prev, color: true }))}
                options={toOptions(COLOR_OPTIONS)}
              />

              <div className="mv-field">
                <label className="mv-label" htmlFor="mv-battery">Battery Capacity</label>
                <input
                  id="mv-battery"
                  className={`mv-input${getError('batteryCapacity') ? ' error' : ''}`}
                  value={draft.batteryCapacity}
                  onChange={(event) => setField('batteryCapacity', event.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, batteryCapacity: true }))}
                  placeholder="e.g. 60 kWh"
                  required
                />
                <div className="mv-help">Include unit (kWh) for clarity.</div>
                {getError('batteryCapacity') && <div className="mv-error" role="alert">{getError('batteryCapacity')}</div>}
              </div>
            </div>

            <div className="mv-field">
              <div className="mv-label">Connector Type</div>
              <div className="mv-help">Select all connectors your vehicle supports.</div>
              <div className="mv-connector-group" role="group" aria-label="Connector types">
                {CONNECTOR_OPTIONS.map((type) => (
                  <label key={type} className="mv-check">
                    <input
                      type="checkbox"
                      checked={draft.connectorTypes.includes(type)}
                      onChange={() => toggleConnector(type)}
                      onBlur={() => setTouched((prev) => ({ ...prev, connectorTypes: true }))}
                    />
                    {type}
                  </label>
                ))}
              </div>
              {getError('connectorTypes') && <div className="mv-error" role="alert">{getError('connectorTypes')}</div>}
            </div>

            <div className="mv-grid-2">
              <VehicleDropdown
                id="mv-power"
                label="Max Charging Power"
                value={draft.maxPower}
                onChange={(value) => setField('maxPower', value)}
                onTouched={() => setTouched((prev) => ({ ...prev, maxPower: true }))}
                options={toOptions(POWER_OPTIONS)}
                error={getError('maxPower')}
              />

              <div className="mv-field">
                <label className="mv-label" htmlFor="mv-nick">Vehicle Nickname (optional)</label>
                <input
                  id="mv-nick"
                  className="mv-input"
                  value={draft.nickname}
                  onChange={(event) => setField('nickname', event.target.value)}
                  placeholder="e.g. My Daily EV"
                />
              </div>
            </div>

            <div className="mv-field">
              <label className="mv-label" htmlFor="mv-image-url">Vehicle Image URL (optional)</label>
              <input
                id="mv-image-url"
                className="mv-input"
                type="url"
                value={draft.imageUrl}
                onChange={(event) => setField('imageUrl', event.target.value)}
                placeholder="https://example.com/your-ev-image.jpg"
              />
              <div className="mv-help">Add a hosted image URL if you want the vehicle card to show a preview.</div>
              {draft.imageUrl.trim() ? (
                <div className="mv-image-preview">
                  <img src={draft.imageUrl} alt="" className="mv-image-preview-media" />
                  <div className="mv-image-preview-copy">
                    <div className="mv-image-preview-title">Preview ready</div>
                    <div className="mv-image-preview-text">This image will appear on your vehicle card.</div>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mv-field mv-default-section">
              <div className="mv-toggle">
                <div className="mv-toggle-text">
                  <div className="mv-toggle-title">Default Vehicle</div>
                  <div className="mv-toggle-subtitle">Set as default vehicle</div>
                </div>

                <button
                  type="button"
                  className="mv-switch"
                  data-on={draft.isDefault ? 'true' : 'false'}
                  onClick={() => setField('isDefault', !draft.isDefault)}
                  aria-pressed={draft.isDefault}
                  aria-label="Set as default vehicle"
                >
                  <span className="mv-switch-knob" />
                </button>
              </div>
            </div>
          </div>

          <div className="mv-drawer-footer">
            <button type="button" className="mv-btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="mv-btn-primary" disabled={!isValid || loading} aria-busy={loading}>
              {loading ? 'Saving...' : 'Save Vehicle'}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
