import { useState, type SubmitEvent } from 'react';
import { Form, InputGroup, Button } from 'react-bootstrap';
import type { Place, User } from '../types';

type EditPlaceFormProps = {
  place: Place;
  user: User;
  onSaved: (id: number, name: string) => void;
  onCancel: () => void;
};

export const EditPlaceForm = ({
  place,
  user,
  onSaved,
  onCancel,
}: EditPlaceFormProps) => {
  const [name, setName] = useState(place.Name);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) return;

    const response = await fetch(
      `${import.meta.env.VITE_SERVER_URL}/api/places/${place.ID}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.Token}`,
        },
        body: JSON.stringify({
          Name: name,
          UserID: place.UserID,
          Latitude: place.Latitude,
          Longitude: place.Longitude,
        }),
      }
    );

    if (!response.ok) {
      const text = await response.text();
      console.error('Update failed:', response.status, text);
      alert(`Update failed: ${text}`);
      return;
    }

    onSaved(place.ID, name);
  };

  return (
    <Form onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()}>
      <InputGroup size="sm">
        <Form.Control
          className='rounded-pill'
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
          required
        />
        <Button  className='rounded-pill save-place' type="submit" variant="success" title="Save">
          <i className="bi bi-check-lg" />
        </Button>
        <Button className='rounded-pill' type="button" variant="outline-secondary" onClick={onCancel} title="Cancel">
          <i className="bi bi-x-lg" />
        </Button>
      </InputGroup>
    </Form>
  );
};