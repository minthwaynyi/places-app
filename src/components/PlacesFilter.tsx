import { Button, Form, InputGroup } from 'react-bootstrap';
import type { User } from '../types';
import { OwnerMultiSelect } from './OwnerMultiSelect';

type PlacesFilterProps = {
  users: User[];
  nameFilter: string;
  selectedUserIds: number[];
  onNameFilterChange: (value: string) => void;
  onSelectedUserIdsChange: (ids: number[]) => void;
  onReset: () => void;
};

export const PlacesFilter = ({
  users,
  nameFilter,
  selectedUserIds,
  onNameFilterChange,
  onSelectedUserIdsChange,
  onReset,
}: PlacesFilterProps) => {
  const hasActiveFilters = nameFilter.trim() !== '' || selectedUserIds.length > 0;

  return (
    <div className="p-3 bg-body-tertiary border rounded d-flex flex-column gap-2">
      <div className="d-flex justify-content-between align-items-center">
        <span className="small fw-semibold text-body-secondary">
          <i className="bi bi-funnel me-1" />
          Filter Places
        </span>
        {hasActiveFilters && (
          <Button
            variant="link"
            size="sm"
            className="p-0 text-decoration-none"
            onClick={onReset}
          >
            Reset
          </Button>
        )}
      </div>

      <InputGroup size="sm">
        <InputGroup.Text>
          <i className="bi bi-search" />
        </InputGroup.Text>
        <Form.Control
          type="text"
          placeholder="Search by place name..."
          value={nameFilter}
          onChange={(e) => onNameFilterChange(e.target.value)}
        />
      </InputGroup>

      <OwnerMultiSelect
        users={users}
        selectedIds={selectedUserIds}
        onChange={onSelectedUserIdsChange}
      />
    </div>
  );
};