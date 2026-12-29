import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { WeatherData } from "../services/weather-data";
import { Location } from "../services/location";

@Component({
  standalone: false,
  selector: 'app-weather-data-list',
  templateUrl: 'weather-data-list.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['weather-data-list.component.css']
})
export class WeatherDataListComponent {
  @Input() weatherDataList: WeatherData[] = [];
}
