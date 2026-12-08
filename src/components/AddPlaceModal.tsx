import { useState, type SubmitEvent } from 'react';
import { Modal, Form, Button, InputGroup, Row, Col, Alert } from 'react-bootstrap';
import type { Place, User } from '../types';
import Image from "react-bootstrap/Image";

type AddPlaceModalProps = {
  show: boolean;
  onHide: () => void;
  user: User;
  selectedCoords: { lat: number; lng: number } | null;
  onCoordsChange: (coords: { lat: number; lng: number } | null) => void;
  onPlaceAdded: (newPlace: Place) => void;
  onLocationFound: (coords: { lat: number; lng: number }) => void;
  onStartMapPick: () => void;
};

export const AddPlaceModal = ({
  show,
  onHide,
  user,
  selectedCoords,
  onCoordsChange,
  onPlaceAdded,
  onLocationFound,
  onStartMapPick,
}: AddPlaceModalProps) => {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [feedback, setFeedback] = useState<{
    variant: 'danger' | 'success' | 'info';
    text: string;
  } | null>(null);
  const [searching, setSearching] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const latitude = selectedCoords ? selectedCoords.lat.toString() : '';
  const longitude = selectedCoords ? selectedCoords.lng.toString() : '';

  const handleClose = () => {
    setName('');
    setAddress('');
    setFeedback(null);
    onHide();
  };

  const handleAddressSearch = async () => {
    if (!address.trim()) return;
    setSearching(true);
    setFeedback({ variant: 'info', text: 'Searching address...' });

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
        address
      )}`;
      const response = await fetch(url);
      const results = await response.json();

      if (!results.length) {
        setFeedback({ variant: 'danger', text: 'Address not found.' });
        return;
      }

      const lat = parseFloat(results[0].lat);
      const lng = parseFloat(results[0].lon);

      onLocationFound({ lat, lng });
      setFeedback({
        variant: 'success',
        text: 'Address found! Enter a place name and click Add Place.',
      });
    } catch {
      setFeedback({ variant: 'danger', text: 'Address lookup failed. Please try again.' });
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    if (!name.trim()) {
      setFeedback({ variant: 'danger', text: 'Place name is required.' });
      return;
    }

    if (!user.Token) {
      setFeedback({
        variant: 'danger',
        text: 'Missing authentication token. Please log in again.',
      });
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(import.meta.env.VITE_SERVER_URL + '/api/places', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.Token}`,
        },
        body: JSON.stringify({
          Name: name.trim(),
          UserID: user.ID,
          Latitude: parseFloat(latitude),
          Longitude: parseFloat(longitude),
        }),
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          setFeedback({
            variant: 'danger',
            text: 'Unauthorized. Your session may have expired—please log in again.',
          });
        } else {
          setFeedback({
            variant: 'danger',
            text: 'Failed to add place. Check your inputs.',
          });
        }
        return;
      }

      const createdPlace: Place = await response.json();
      onPlaceAdded(createdPlace);
      handleClose();
    } catch {
      setFeedback({ variant: 'danger', text: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title className="d-flex align-items-center gap-2">
          <Image src="/placesapp_favicon.png" style={{ width: "1.5em", height: "1.5em", verticalAlign: "-0.125em" }}/>
          Add a New Place
        </Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {feedback && <Alert variant={feedback.variant}>{feedback.text}</Alert>}

          <Form.Group className="mb-3" controlId="placeAddressLookup">
            <Form.Label>Street Address (optional lookup)</Form.Label>
            <InputGroup>
              <Form.Control
                className='rounded-pill'
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Torikatu 1, Joensuu"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddressSearch();
                  }
                }}
              />
              <Button
                className='rounded-pill ms-2'
                type="button"
                variant="outline-secondary"
                onClick={handleAddressSearch}
                disabled={searching}
              >
                <i className="bi bi-search me-1" />
                {searching ? 'Finding...' : 'Find'}
              </Button>
            </InputGroup>
          </Form.Group>

          <Form.Group className="mb-3" controlId="placeName">
            <Form.Label>Place Name</Form.Label>
            <Form.Control
              className="rounded-pill"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              pattern=".*\S+.*"
              title="Place name cannot be empty or only spaces"
              placeholder="e.g. Favorite Coffee Shop"
              required
            />
          </Form.Group>

          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="form-label mb-0">Coordinates</span>
            <Button
              className="rounded-pill"
              type="button"
              variant="primary"
              size="sm"
              onClick={onStartMapPick}
            >
              <i className="bi bi-geo me-1" />
              Pick on Map
            </Button>
          </div>

          <Row className="g-2">
            <Col sm={6}>
              <Form.Group controlId="placeLatitude">
                <Form.Label className="small text-body-secondary">Latitude</Form.Label>
                <Form.Control
                  className="rounded-pill"
                  type="number"
                  step="any"
                  value={latitude}
                  onChange={(e) =>
                    onCoordsChange({
                      lat: parseFloat(e.target.value) || 0,
                      lng: selectedCoords?.lng ?? 0,
                    })
                  }
                  placeholder="62.5900"
                  required
                />
              </Form.Group>
            </Col>

            <Col sm={6}>
              <Form.Group controlId="placeLongitude">
                <Form.Label className="small text-body-secondary">Longitude</Form.Label>
                <Form.Control
                  className="rounded-pill"
                  type="number"
                  step="any"
                  value={longitude}
                  onChange={(e) =>
                    onCoordsChange({
                      lat: selectedCoords?.lat ?? 0,
                      lng: parseFloat(e.target.value) || 0,
                    })
                  }
                  placeholder="29.7700"
                  required
                />
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>

        <Modal.Footer>
          <Button className="rounded-pill" type="button" variant="outline-secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button  className="rounded-pill" type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Adding...' : 'Add Place'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};