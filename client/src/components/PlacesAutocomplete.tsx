import { useRef, useEffect, useState, useCallback } from "react";
import { useMapsLibrary } from "@vis.gl/react-google-maps";
import { Input } from "@/components/ui/input";

interface PlacesAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onPlaceSelect?: (place: any) => void;
  placeholder?: string;
  id?: string;
  "data-testid"?: string;
}

export function PlacesAutocomplete({
  value,
  onChange,
  onPlaceSelect,
  placeholder = "Zoek een locatie...",
  id,
  "data-testid": dataTestId,
}: PlacesAutocompleteProps) {
  const [placeAutocomplete, setPlaceAutocomplete] = useState<any>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const places = useMapsLibrary("places");
  const listenerRef = useRef<any>(null);

  const handlePlaceChanged = useCallback(() => {
    if (!placeAutocomplete) return;
    
    try {
      const place = placeAutocomplete.getPlace();
      if (place.formatted_address) {
        onChange(place.formatted_address);
        onPlaceSelect?.(place);
      }
    } catch (error) {
      console.error("Error getting place:", error);
    }
  }, [placeAutocomplete, onChange, onPlaceSelect]);

  useEffect(() => {
    if (!places || !inputRef.current) return;

    try {
      const options = {
        fields: ["formatted_address", "geometry", "name"],
      };

      const autocomplete = new (places as any).Autocomplete(inputRef.current, options);
      setPlaceAutocomplete(autocomplete);

      return () => {
        if (autocomplete && (window as any).google) {
          (window as any).google.maps.event.clearInstanceListeners(autocomplete);
        }
      };
    } catch (error) {
      console.error("Error initializing autocomplete:", error);
    }
  }, [places]);

  useEffect(() => {
    if (!placeAutocomplete) return;

    try {
      if (listenerRef.current && (window as any).google) {
        (window as any).google.maps.event.removeListener(listenerRef.current);
      }

      listenerRef.current = placeAutocomplete.addListener("place_changed", handlePlaceChanged);

      return () => {
        if (listenerRef.current && (window as any).google) {
          (window as any).google.maps.event.removeListener(listenerRef.current);
        }
      };
    } catch (error) {
      console.error("Error setting up place listener:", error);
    }
  }, [placeAutocomplete, handlePlaceChanged]);

  return (
    <Input
      ref={inputRef}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      id={id}
      data-testid={dataTestId}
    />
  );
}
