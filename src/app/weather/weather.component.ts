import { Component, OnInit, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { WeatherDataService } from "../services/weather-data.service";
import { WeatherData } from "../services/weather-data";
import { Observable, interval, forkJoin } from "rxjs";
import { ConfigurationService } from "../services/configuration.service";
import { Location } from "../services/location";
import { GeoDistanceService } from "../services/geo-distance.service";

@Component({
  standalone: false,
  selector: 'app-weather',
  templateUrl: './weather.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./weather.component.css']
})
export class WeatherComponent implements OnInit {
  public locations: Location[];
  public weatherDataList: WeatherData[];

  public errorMessage: string;
  @Output() updateEvent = new EventEmitter();

  constructor(private weatherService: WeatherDataService,
     private configurationService: ConfigurationService,
     private geoDistanceService: GeoDistanceService) {}

  ngOnInit() {
    this.fetchLocations();
  }

  private fetchLocations() {
    this.configurationService.fetchConfiguration().subscribe(configuration => this.locations = configuration.locations,
        error => this.errorMessage = <any>error, () => this.locationsReceived());
  }

  private locationsReceived() {
    this.fetchWeatherData();
    interval(180000).subscribe(() => this.fetchWeatherData());
  }

  private fetchWeatherData(): void {
    this.weatherService.fetchWeatherData().subscribe(weatherData => this.weatherDataList = weatherData,
        error => this.errorMessage = <any>error, () => this.processWeatherData());
  }

  private processWeatherData() {
    for (let weatherData of this.weatherDataList) {
      this.addLocation(weatherData);
    }

    this.sortByDistance();
  }

  /**
   * Sortiert die Stationen nach ihrer Entfernung zum aktuellen Standort,
   * die nächstliegende zuerst. Sobald die Entfernung nicht bestimmt werden
   * konnte (z. B. fehlende Geolocation-Erlaubnis), bleibt die Reihenfolge
   * unverändert.
   */
  private sortByDistance(): void {
    forkJoin(this.weatherDataList.map(weatherData =>
          this.geoDistanceService.distanceKm(weatherData.latitude, weatherData.longitude)))
        .subscribe(distances => {
          this.weatherDataList = this.weatherDataList
              .map((weatherData, index) => ({ weatherData, distance: distances[index] }))
              .sort((a, b) => (a.distance ?? Number.MAX_VALUE) - (b.distance ?? Number.MAX_VALUE))
              .map(entry => entry.weatherData);
          this.updateEvent.emit(new Date());
        });
  }

  private addLocation(weatherData:WeatherData) {
    for (let location of this.locations) {
      if (location.location == weatherData.id) {
        weatherData.locationObj = location;
        break;
      }
    }
  }
}
