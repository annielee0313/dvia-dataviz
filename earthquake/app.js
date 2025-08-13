// Create the map and set a minimum zoom level
let map = L.map('map', {
    minZoom: 3, // Set the minimum zoom level to 3 or any value you prefer
}).setView([23.6978, 120.9605], 3); // Center the map on Taiwan and set the zoom level


// Add the tile layer to the map
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);


// Define the maximum bounds for the map
let southWest = L.latLng(-85, -180); // Define the southwestern corner
let northEast = L.latLng(85, 180);   // Define the northeastern corner
let maxBounds = L.latLngBounds(southWest, northEast);

// Set the maximum bounds for the map
map.setMaxBounds(maxBounds);

// Restrict the map view to fit within the maximum bounds
map.on('drag', function () {
    map.panInsideBounds(maxBounds, { animate: false });
});


// Create marker cluster group and heatmap data array
let markers = L.markerClusterGroup();
let heatmapData = [];

let cfg = {
    radius: 60,
    maxOpacity: .7,
    latField: 'lat',
    lngField: 'lng',
    valueField: 'magnitude'
};
let heatmapLayer = new HeatmapOverlay(cfg);
map.addLayer(heatmapLayer);



d3.csv("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.csv").then(data => {
    data.forEach(d => {
        // Extract data from CSV
        let lat = parseFloat(d.latitude);
        let lon = parseFloat(d.longitude);
        let magnitude = parseFloat(d.mag);
        let place = d.place;

        // Add data to the heatmapData array
        heatmapData.push({
            lat: lat,
            lng: lon,
            magnitude: magnitude * 5
        });

        // Adjust marker properties based on magnitude
        let markerRadius = magnitude * 2; // Modify the marker size
        let markerColor = getColor(magnitude); // Modify the marker color
        let markerFillOpacity = 0.7; // Modify the fill opacity

        // Create a marker with updated properties
        let marker = L.circleMarker([lat, lon], {
            radius: markerRadius,
            color: markerColor,
            fillOpacity: markerFillOpacity
        });

        // Bind a tooltip to the marker
        marker.bindTooltip(`Magnitude: ${magnitude}<br>Location: ${place}`);

        // Add the marker to the marker cluster
        markers.addLayer(marker);
    });

    // Set the heatmap data and add the marker cluster to the map
    heatmapLayer.setData({ data: heatmapData });
    map.addLayer(markers);
});

function getColor(magnitude) {
    // Define your custom color scale based on the magnitude
    if (magnitude > 8) {
        return 'red';
    } else if (magnitude > 6) {
        return 'orange';
    } else if (magnitude > 4) {
        return 'yellow';
    } else if (magnitude > 2) {
        return 'green';
    } else {
        return 'blue';
    }
}

// Create a legend control
const legend = L.control({ position: 'topright' });

legend.onAdd = function (map) {
    const div = L.DomUtil.create('div', 'info legend');
    div.innerHTML = `
        <h4>Magnitude</h4>
        <div class="legend-item">
            <div class="legend-color" style="background: red;"></div>
            <span> > 8</span>
        </div>
        <div class="legend-item">
            <div class="legend-color" style="background: orange;"></div>
            <span> > 6</span>
        </div>
        <div class="legend-item">
            <div class="legend-color" style="background: yellow;"></div>
            <span> > 4</span>
        </div>
        <div class="legend-item">
            <div class="legend-color" style="background: green;"></div>
            <span> > 2</span>
        </div>
        <div class="legend-item">
            <div class="legend-color" style="background: blue;"></div>
            <span> <= 2</span>
        </div>
    `;
    return div;
};

legend.addTo(map);
