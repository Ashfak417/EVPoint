'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import VehicleHeader from '@/components/vehicles/VehicleHeader';
import VehicleEmptyState from '@/components/vehicles/VehicleEmptyState';
import VehicleList from '@/components/vehicles/VehicleList';
import VehicleFormModal from '@/components/vehicles/VehicleFormModal';
import VehicleDetailsModal from '@/components/vehicles/VehicleDetailsModal';
import DeleteVehicleModal from '@/components/vehicles/DeleteVehicleModal';
import VehicleToast from '@/components/vehicles/VehicleToast';
import {
  createVehicle,
  deleteVehicle,
  getVehicleById,
  getVehicles,
  setDefaultVehicle,
  updateVehicle,
} from '@/lib/vehicleApi';
import '@/styles/my-vehicles.css';

const EMPTY_ACTION_STATE = { type: '', vehicleId: null };

export default function MyVehiclesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState('add');
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [detailsVehicle, setDetailsVehicle] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionState, setActionState] = useState(EMPTY_ACTION_STATE);
  const [toast, setToast] = useState(null);

  const count = vehicles.length;
  const defaultVehicle = useMemo(() => vehicles.find((vehicle) => vehicle.isDefault) || null, [vehicles]);
  const connectorCount = useMemo(
    () => new Set(vehicles.flatMap((vehicle) => vehicle.connectorTypes || [])).size,
    [vehicles]
  );

  const loadVehicles = useCallback(async ({ showLoader = true } = {}) => {
    if (showLoader) {
      setLoading(true);
    }

    try {
      const response = await getVehicles();
      setVehicles(response.data || []);
      setPageError('');
    } catch (error) {
      setPageError(error?.data?.message || 'Unable to load your vehicles right now.');
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const openAdd = () => {
    setFormMode('add');
    setEditingVehicle(null);
    setFormOpen(true);
  };

  const openEdit = (vehicle) => {
    setFormMode('edit');
    setEditingVehicle(vehicle);
    setFormOpen(true);
  };

  const handleSave = async (payload) => {
    if (formMode === 'edit' && editingVehicle) {
      const response = await updateVehicle(editingVehicle.id, payload);
      await loadVehicles({ showLoader: false });
      setToast({
        title: 'Vehicle updated',
        message: response.message || 'Your vehicle details are now up to date.',
      });
      return response;
    }

    const response = await createVehicle(payload);
    await loadVehicles({ showLoader: false });
    setToast({
      title: 'Vehicle added',
      message: response.message || 'Your EV has been added to your garage.',
    });
    return response;
  };

  const handleView = async (vehicle) => {
    setDetailsVehicle(vehicle);
    setDetailsLoading(true);

    try {
      const response = await getVehicleById(vehicle.id);
      setDetailsVehicle(response.data || vehicle);
    } catch {
      setDetailsVehicle(vehicle);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleSetDefault = async (vehicle) => {
    try {
      setActionState({ type: 'default', vehicleId: vehicle.id });
      const response = await setDefaultVehicle(vehicle.id);
      await loadVehicles({ showLoader: false });
      setToast({
        title: 'Default updated',
        message: response.message || `${vehicle.brand} ${vehicle.model} is now your default vehicle.`,
      });
    } catch (error) {
      setToast({
        title: 'Update failed',
        message: error?.data?.message || 'We could not update the default vehicle just now.',
      });
    } finally {
      setActionState(EMPTY_ACTION_STATE);
    }
  };

  const handleDeleteConfirm = async (vehicle) => {
    try {
      setActionState({ type: 'delete', vehicleId: vehicle.id });
      const response = await deleteVehicle(vehicle.id);
      setDeleteTarget(null);
      setDetailsVehicle((current) => (current?.id === vehicle.id ? null : current));
      await loadVehicles({ showLoader: false });
      setToast({
        title: 'Vehicle removed',
        message: response.message || 'The vehicle has been removed from your account.',
      });
    } catch (error) {
      setToast({
        title: 'Delete failed',
        message: error?.data?.message || 'We could not remove that vehicle right now.',
      });
    } finally {
      setActionState(EMPTY_ACTION_STATE);
    }
  };

  return (
    <div className="mv-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((value) => !value)}
        activeItem="vehicles"
      />

      <main className="mv-content">
        <div className="mv-scroll-area">
          <div className="mv-container">
            <VehicleHeader
              count={count}
              onAdd={openAdd}
              connectorCount={connectorCount}
              defaultVehicleName={defaultVehicle ? `${defaultVehicle.brand} ${defaultVehicle.model}` : ''}
            />

            <section className="mv-overview-grid" aria-label="Vehicle overview">
              <article className="mv-overview-card highlight">
                <span className="mv-overview-label">Default Vehicle</span>
                <strong className="mv-overview-value">
                  {defaultVehicle ? `${defaultVehicle.brand} ${defaultVehicle.model}` : 'Not set yet'}
                </strong>
                <span className="mv-overview-copy">
                  {defaultVehicle
                    ? `${defaultVehicle.plateNumber} is ready to preselect during booking.`
                    : 'Choose a default vehicle to make future bookings faster.'}
                </span>
              </article>
              <article className="mv-overview-card">
                <span className="mv-overview-label">Registered Vehicles</span>
                <strong className="mv-overview-value">{count}</strong>
                <span className="mv-overview-copy">
                  {count === 0 ? 'Start with your first EV.' : 'Your garage is ready across the platform.'}
                </span>
              </article>
              <article className="mv-overview-card">
                <span className="mv-overview-label">Connector Coverage</span>
                <strong className="mv-overview-value">{connectorCount || '0'}</strong>
                <span className="mv-overview-copy">
                  Connector profiles stay ready for future booking and reservation flows.
                </span>
              </article>
            </section>

            {pageError ? (
              <div className="mv-alert surface" role="alert">
                <div>
                  <div className="mv-alert-title">We could not load your vehicles</div>
                  <div className="mv-alert-copy">{pageError}</div>
                </div>
                <button type="button" className="mv-btn-secondary" onClick={() => loadVehicles()}>
                  Try Again
                </button>
              </div>
            ) : null}

            {loading ? (
              <section className="mv-loading-panel" aria-live="polite">
                <div className="btn-spinner mv-inline-spinner" aria-hidden="true" />
                <div>
                  <div className="mv-loading-title">Loading your vehicles</div>
                  <div className="mv-loading-copy">Syncing your EV garage from the backend.</div>
                </div>
              </section>
            ) : vehicles.length === 0 ? (
              <VehicleEmptyState onAdd={openAdd} />
            ) : (
              <VehicleList
                vehicles={vehicles}
                onView={handleView}
                onEdit={openEdit}
                onDelete={setDeleteTarget}
                onSetDefault={handleSetDefault}
                actionState={actionState}
              />
            )}
          </div>
        </div>
      </main>

      <VehicleFormModal
        open={formOpen}
        mode={formMode}
        initialVehicle={editingVehicle}
        onClose={() => setFormOpen(false)}
        onSave={handleSave}
      />

      <VehicleDetailsModal
        vehicle={detailsVehicle}
        loading={detailsLoading}
        onClose={() => {
          setDetailsVehicle(null);
          setDetailsLoading(false);
        }}
      />

      <DeleteVehicleModal
        vehicle={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        loading={actionState.type === 'delete' && actionState.vehicleId === deleteTarget?.id}
      />

      {toast && (
        <VehicleToast
          title={toast.title}
          message={toast.message}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
