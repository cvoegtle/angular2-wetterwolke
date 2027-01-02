import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import * as L from 'leaflet';
import { WeatherDataService } from '../services/weather-data.service';
import { ConfigurationService } from '../services/configuration.service';
import { WeatherData } from '../services/weather-data';
import { Location } from '../services/location';
import { GeoDistanceService } from '../services/geo-distance.service';

/**
 * Zeigt alle aktiven Wetterstationen auf einer OpenStreetMap-Karte.
 * Ein Klick auf den Marker einer Station zeigt deren aktuelle
 * Wetterdaten in einem Popup.
 */
@Component({
  standalone: false,
  selector: 'app-map',
  templateUrl: './map.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./map.component.css']
})
export class MapComponent implements AfterViewInit, OnDestroy {
  @ViewChild('map') mapElement: ElementRef<HTMLElement>;

  public errorMessage: string;

  private locations: Location[];
  private weatherDataList: WeatherData[];
  private map: L.Map;
  private markerLayer: L.LayerGroup;
  private userLayer: L.LayerGroup;
  private fitted: boolean = false;
  private refreshInterval: number;

  constructor(private weatherService: WeatherDataService,
              private configurationService: ConfigurationService,
              private geoDistanceService: GeoDistanceService) {
  }

  ngAfterViewInit() {
    this.map = L.map(this.mapElement.nativeElement);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-Mitwirkende'
    }).addTo(this.map);
    this.markerLayer = L.layerGroup().addTo(this.map);
    // Eigene Ebene, damit der Benutzer-Marker bei Daten-Refreshes
    // nicht mit den Stations-Markern geleert wird.
    this.userLayer = L.layerGroup().addTo(this.map);

    this.showUserPosition();
    this.fetchLocations();
    this.refreshInterval = setInterval(() => this.fetchWeatherData(), 180000);
  }

  ngOnDestroy() {
    clearInterval(this.refreshInterval);
    if (this.map) {
      this.map.remove();
    }
  }

  private fetchLocations() {
    this.configurationService.fetchConfiguration().subscribe(
        configuration => this.locations = configuration.locations,
        error => this.errorMessage = <any>error,
        () => this.fetchWeatherData());
  }

  private fetchWeatherData() {
    this.weatherService.fetchWeatherData().subscribe(
        weatherData => {
          this.weatherDataList = weatherData;
          this.updateStations();
        },
        error => this.errorMessage = <any>error);
  }

  /**
   * Setzt für alle Stationen mit Koordinaten einen Marker.
   */
  private updateStations() {
    if (!this.map || !this.weatherDataList) {
      return;
    }
    this.markerLayer.clearLayers();
    const stations = this.weatherDataList.filter(data => data.latitude != null && data.longitude != null);
    for (let data of stations) {
      this.attachLocation(data);
      const marker = L.marker([data.latitude, data.longitude], { icon: this.stationIcon() });
      marker.bindPopup(this.popupHtml(data));
      this.markerLayer.addLayer(marker);
    }
    this.fitStations(stations);
  }

  private attachLocation(weatherData: WeatherData) {
    if (!this.locations) {
      return;
    }
    for (let location of this.locations) {
      if (location.location == weatherData.id) {
        weatherData.locationObj = location;
        break;
      }
    }
  }

  /**
   * Zoomt beim ersten Laden auf die deutschen Stationen, bei späteren
   * Aktualisierungen bleibt die aktuelle Ansicht bestehen.
   */
  private fitStations(stations: WeatherData[]) {
    if (this.fitted || stations.length == 0) {
      return;
    }
    this.fitted = true;
    // Nur die deutschen Stationen einrahmen, damit eine fremde
    // Station (z. B. Shenzen) die Ansicht nicht unnötig wegzoomt.
    const german = stations.filter(data => this.isInGermany(data.latitude, data.longitude));
    const viewStations = german.length > 0 ? german : stations;
    if (viewStations.length == 1) {
      this.map.setView([viewStations[0].latitude, viewStations[0].longitude], 12);
    } else {
      const bounds = L.latLngBounds(viewStations.map(data => [data.latitude, data.longitude]));
      this.map.fitBounds(bounds, { padding: [40, 40] });
    }
  }

  /**
   * Grober Bounding-Box für Deutschland (inkl. etwas Puffer), um
   * deutsche von fremden Stationen zu unterscheiden.
   */
  private isInGermany(latitude: number, longitude: number): boolean {
    return latitude >= 47.0 && latitude <= 55.5
        && longitude >= 5.5 && longitude <= 15.5;
  }

  private stationIcon(): L.DivIcon {
    return L.divIcon({
      className: 'station-marker',
      html: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="30" height="30">'
          + '<path fill="#e53935" stroke="#b71c1c" stroke-width="0.5" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>'
          + '<circle cx="12" cy="9" r="2.5" fill="#ffffff"/></svg>',
      iconSize: [30, 30],
      iconAnchor: [15, 28],
      popupAnchor: [0, -26]
    });
  }

  /**
   * Zeigt den Standort des Benutzers als blauen Punkt an, sofern die
   * Browser-Geolocation eine Position liefert.
   */
  private showUserPosition() {
    this.geoDistanceService.userPosition().subscribe(coords => {
      if (!coords || !this.map) {
        return;
      }
      L.marker([coords.latitude, coords.longitude], { icon: this.userIcon() })
          .addTo(this.userLayer);
    });
  }

  private userIcon(): L.DivIcon {
    return L.divIcon({
      className: 'user-marker',
      html: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22">'
          + '<circle cx="12" cy="12" r="6.5" fill="#1a73e8" stroke="#ffffff" stroke-width="3"/></svg>',
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });
  }

  /**
   * Baut den Popup-Inhalt mit den aktuellen Wetterdaten einer Station.
   */
  private popupHtml(weatherData: WeatherData): string {
    const lines: string[] = [];
    const title = weatherData.location + ' - ' + weatherData.localtime
        + (this.isLate(weatherData) ? ' <span class="map-popup-late">(veraltet)</span>' : '');
    lines.push('<div class="map-popup-title">' + title + '</div>');
    lines.push('<div>Temperatur: ' + this.format(weatherData.temperature) + ' °C'
        + (weatherData.inside_temperature ? ' / ' + this.format(weatherData.inside_temperature) + ' °C' : '') + '</div>');
    lines.push('<div>Luftfeuchtigkeit: ' + this.format(weatherData.humidity) + ' %'
        + (weatherData.inside_humidity ? ' / ' + this.format(weatherData.inside_humidity) + ' %' : '') + '</div>');
    if (weatherData.barometer) {
      lines.push('<div>Luftdruck: ' + this.format(weatherData.barometer, 0) + ' hPa</div>');
    }
    if (weatherData.solarradiation) {
      lines.push('<div>Sonneneinstrahlung: ' + this.format(weatherData.solarradiation, 0) + ' W/m²</div>');
    }
    if (weatherData.UV) {
      lines.push('<div>UV Index: ' + this.format(weatherData.UV, 0) + '</div>');
    }
    if (weatherData.rain_today) {
      lines.push('<div>Regen: ' + this.format(weatherData.rain_today) + ' l'
          + (weatherData.rain ? ' / ' + this.format(weatherData.rain) + ' l' : '') + '</div>');
    }
    if (weatherData.wind) {
      lines.push('<div>Wind: ' + this.format(weatherData.wind) + ' km/h</div>');
    }
    if (weatherData.watt) {
      lines.push('<div>Solarleistung: ' + this.format(weatherData.watt) + ' W</div>');
    }
    return lines.join('');
  }

  private isLate(weatherData: WeatherData): boolean {
    let now: number = Date.now();
    let timestamp: number = Date.parse(weatherData.timestamp);
    return (now - timestamp) > 60 * 20 * 1000;
  }

  private format(value: number, digits: number = 1): string {
    return value == null ? '' : value.toFixed(digits).replace('.', ',');
  }
}