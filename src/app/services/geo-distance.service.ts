import { Injectable } from "@angular/core";
import { from, Observable, of } from "rxjs";
import { map } from "rxjs/operators";

/**
 * Bestimmt die Entfernung von unserem Standort (Browser-Geolocation)
 * zur jeweiligen Wetterstation und formatiert sie zur Anzeige
 * (z. B. "12,4 km").
 */
@Injectable()
export class GeoDistanceService {
  private positionPromise: Promise<GeolocationCoordinates | null>;

  constructor() {
    this.positionPromise = this.requestPosition();
  }

  /**
   * Liefert die aktuelle Position des Benutzers (Browser-Geolocation),
   * oder null, wenn sie nicht verfügbar ist.
   */
  public userPosition(): Observable<GeolocationCoordinates | null> {
    return from(this.positionPromise);
  }

  /**
   * Liefert die Entfernung zur Station als formatierten String,
   * oder null, wenn unser Standort oder die Stationskoordinaten
   * nicht verfügbar sind.
   */
  public distanceTo(latitude?: number, longitude?: number): Observable<string | null> {
    return this.distanceKm(latitude, longitude).pipe(
      map(km => km == null ? null : this.formatDistance(km)));
  }

  /**
   * Liefert die Entfernung zur Station in Kilometern (roh, zur Sortierung),
   * oder null, wenn unser Standort oder die Stationskoordinaten
   * nicht verfügbar sind.
   */
  public distanceKm(latitude?: number, longitude?: number): Observable<number | null> {
    if (latitude == null || longitude == null) {
      return of(null);
    }
    return from(this.positionPromise).pipe(
      map(position => position == null ? null : this.haversineKm(position, latitude, longitude)));
  }

  private requestPosition(): Promise<GeolocationCoordinates | null> {
    if (!('geolocation' in navigator)) {
      return Promise.resolve(null);
    }
    return new Promise(resolve => {
      navigator.geolocation.getCurrentPosition(
          position => resolve(position.coords),
          // Fehlende Erlaubnis oder Fehler: Entfernung wird einfach nicht angezeigt.
          () => resolve(null),
          { timeout: 10000, maximumAge: 600000 });
    });
  }

  /**
   * Großkreis-Distanz (Haversine-Formel) in Kilometern.
   */
  private haversineKm(from: GeolocationCoordinates, latitude: number, longitude: number): number {
    const earthRadiusKm = 6371;
    const deltaLatitude = this.toRadians(latitude - from.latitude);
    const deltaLongitude = this.toRadians(longitude - from.longitude);
    const a = Math.sin(deltaLatitude / 2) * Math.sin(deltaLatitude / 2)
        + Math.cos(this.toRadians(from.latitude)) * Math.cos(this.toRadians(latitude))
        * Math.sin(deltaLongitude / 2) * Math.sin(deltaLongitude / 2);
    return 2 * earthRadiusKm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  private toRadians(degrees: number): number {
    return degrees * Math.PI / 180;
  }

  private formatDistance(km: number): string {
    if (km < 1) {
      return Math.round(km * 1000) + " m";
    }
    if (km < 10) {
      return km.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " km";
    }
    return Math.round(km).toLocaleString('de-DE') + " km";
  }
}