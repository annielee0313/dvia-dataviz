// Dependencies: d3.js

// Convert current time to its hex representation in HHMMSS (without '#')
function timeToHex() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0'); 
    return `${hours}${minutes}${seconds}`;
}

// Fill the grid with squares based on the current minute's colors
function populateGridColors() {
    d3.select("#grid").selectAll(".colorSquare").remove(); // Clear existing squares
    
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');

    const squaresData = Array.from({ length: 60 }, (_, i) => {
        const decimalSeconds = i.toString().padStart(2, '0');
        return `${hours}${minutes}${decimalSeconds}`; // Take the current HHMM and append the seconds from 00 to 59
    });    

    d3.select("#grid").selectAll(".colorSquare")
        .data(squaresData)
        .enter()
        .append("div")
        .attr("class", "colorSquare")
        .style("background-color", d => `#${d}`);
}

// Update the hex time display
function updateHexTimeDisplay(hexTime) {
    d3.select("#hexTime").text(`#${hexTime}`);
}

// Update the background color and the squares
function update() {
    const currentHex = timeToHex();
    document.body.style.backgroundColor = `#${currentHex}`;
    
    // Update the hex time display
    updateHexTimeDisplay(currentHex);

    const now = new Date();
    if (now.getSeconds() === 0) {
        populateGridColors();
    }

    d3.select("#grid").selectAll(".colorSquare")
        .each(function(d, i) {
            if (i < now.getSeconds()) {
                d3.select(this).style("background-color", 'white');
            }
        });
}

// Initial population and update
populateGridColors();
const currentHex = timeToHex();
updateHexTimeDisplay(currentHex); // Set initial value
setInterval(update, 1000);

// Modal functionality
document.addEventListener('DOMContentLoaded', function() {
    const infoButton = document.getElementById('infoButton');
    const modal = document.getElementById('infoModal');
    
    // Open modal when info button is clicked
    infoButton.addEventListener('click', function(e) {
        e.stopPropagation();
        modal.style.display = 'flex';
    });
    
    // Close modal when clicking anywhere
    document.addEventListener('click', function(e) {
        if (modal.style.display === 'flex') {
            modal.style.display = 'none';
        }
    });
    
    // Prevent modal from closing when clicking inside the modal
    modal.querySelector('.modal-content').addEventListener('click', function(e) {
        e.stopPropagation();
    });
});
