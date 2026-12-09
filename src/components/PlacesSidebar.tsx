import { useState, useEffect, useRef} from 'react';
import { Offcanvas, Button, ListGroup, Badge } from 'react-bootstrap';
import type { Place, User } from '../types';
import { EditPlaceForm } from './EditPlaceForm';
import { DeletePlaceButton } from './DeletePlaceButton';
import { PlacesFilter } from './PlacesFilter';
import Image from 'react-bootstrap/Image';

type PlacesSidebarProps = {
  show: boolean;
  onHide: () => void;
  places: Place[];
  totalPlacesCount: number;
  users: User[];
  nameFilter: string;
  selectedUserIds: number[];
  onNameFilterChange: (value: string) => void;
  onSelectedUserIdsChange: (ids: number[]) => void;
  onResetFilters: () => void;
  user: User | null;
  selectedId: number | null;
  editingId: number | null;
  onSelect: (id: number) => void;
  onStartEdit: (id: number) => void;
  onCancelEdit: () => void;
  onPlaceSaved: (id: number, name: string) => void;
  onPlaceDeleted: (id: number) => void;
  onOpenAddModal: () => void;
  onOpenAuthModal: () => void;
};

export const PlacesSidebar = ({
  show,
  onHide,
  places,
  totalPlacesCount,
  users,
  nameFilter,
  selectedUserIds,
  onNameFilterChange,
  onSelectedUserIdsChange,
  onResetFilters,
  user,
  selectedId,
  editingId,
  onSelect,
  onStartEdit,
  onCancelEdit,
  onPlaceSaved,
  onPlaceDeleted,
  onOpenAddModal,
  onOpenAuthModal,
}: PlacesSidebarProps) => {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767.98px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const hasActiveFilters = nameFilter.trim() !== '' || selectedUserIds.length > 0;

  const handleItemClick = (id: number) => {
    onSelect(id);
    if (isMobile) {
      onHide();
    }
  };
  const selectedItemRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    selectedItemRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });
  }, [selectedId]);

  return (
    <Offcanvas
      show={show}
      onHide={onHide}
      placement="start"
      backdrop={isMobile}
      scroll={!isMobile}
      className="places-offcanvas shadow"
    >
      <Offcanvas.Header closeButton className="border-bottom">
        <Offcanvas.Title className="fw-bold d-flex align-items-center gap-2 places-title ">
          <Image src="/placesapp_favicon.png" style={{ width: '1.5em', height: '1.5em', verticalAlign: '-0.125em' }}/>
          Places
          <Badge bg="secondary" pill className="fw-normal fs-6">
            {hasActiveFilters ? `${places.length} / ${totalPlacesCount}` : places.length}
          </Badge>
        </Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body className="d-flex flex-column p-0 overflow-hidden">
        <div className="p-3 border-bottom bg-body flex-shrink-0 d-flex flex-column gap-3">
          <PlacesFilter
            users={users}
            nameFilter={nameFilter}
            selectedUserIds={selectedUserIds}
            onNameFilterChange={onNameFilterChange}
            onSelectedUserIdsChange={onSelectedUserIdsChange}
            onReset={onResetFilters}
          />

          {/* Add / Login CTA */}
          {user && user.Token ? (
            <Button
              variant="primary"
              className="w-100 d-flex align-items-center justify-content-center gap-2 rounded-pill"
              onClick={() => {
                if (isMobile) onHide();
                onOpenAddModal();
              }}
            >
              <i className="bi bi-plus-lg" />
              Add New Place
            </Button>
          ) : (
            <Button
              variant="outline-primary"
              className="w-100 d-flex align-items-center justify-content-center gap-2 rounded-pill"
              onClick={onOpenAuthModal}
            >
              <i className="bi bi-person-fill" />
              Log in to add places
            </Button>
          )}
        </div>

        {/* Places List */}
        <div className="flex-grow-1 overflow-y-auto px-3 pb-3">
          {places.length === 0 ? (
            <div className="text-center text-body-secondary small py-4 border-top">
              No places match the current filters.
            </div>
          ) : (
            <ListGroup variant="flush" className="border-top">
              {places.map((p) => {
                const isOwned = Boolean(user && p.UserID === user.ID);
                const isSelected = p.ID === selectedId;
                const isEditing = Boolean(user && editingId === p.ID);

                return (
                  <ListGroup.Item
                    key={p.ID}
                    action={!isEditing}
                    active={isSelected && !isEditing}
                    onClick={() => !isEditing && handleItemClick(p.ID)}
                    className={'py-2 px-3'}
                    ref={isSelected? selectedItemRef : null}
                  >
                    {isEditing && user ? (
                      <EditPlaceForm
                        place={p}
                        user={user}
                        onSaved={onPlaceSaved}
                        onCancel={onCancelEdit}
                      />
                    ) : (
                      <div className="d-flex justify-content-between align-items-center gap-2">
                        <div className="text-truncate">
                          <div className={ 'fw-bold'}>{p.Name}</div>
                          <small className={isSelected ? 'opacity-75' : 'text-body-secondary'}>
                            {p.Latitude.toFixed(4)}, {p.Longitude.toFixed(4)}
                          </small>

                        </div>

                        {isOwned && user && (
                          <div className="d-flex gap-1 flex-shrink-0">
                            <Button
                              variant={isSelected ? 'light' : 'outline-secondary'}
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                onStartEdit(p.ID);
                              }}
                              aria-label="Edit place"
                              title="Edit"
                              className="rounded-pill edit-place"
                            >
                              <i className="bi bi-pencil" />
                            </Button>
                            <DeletePlaceButton
                              placeId={p.ID}
                              user={user}
                              onDeleted={onPlaceDeleted}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </ListGroup.Item>
                );
              })}
            </ListGroup>
          )}
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  );
};