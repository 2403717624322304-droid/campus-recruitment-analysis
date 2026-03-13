// Google Sheets CSV URL
const sheetUrl = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQzuwPZ5meuuMBnEtgPxZIotlAKrzYmm2C4W9FWmF5amP5lJvsrcXmaINeJZ7dKlaJU5YopYovTa2pK/pub?gid=0&single=true&output=csv";

// DOM Elements
const totalStudentsEl = document.getElementById("total-students");
const totalDepartmentsEl = document.getElementById("total-departments");
const chartLoader = document.getElementById("chart-loader");
const tableLoader = document.getElementById("table-loader");
const tableBody = document.getElementById("table-body");
const searchInput = document.getElementById("search-input");

// State
let rawData = [];
let departmentCounts = {};

// Initialize Dashboard
async function initDashboard() {
    try {
        const response = await fetch(sheetUrl);
        const csvText = await response.text();
        
        // Parse CSV using PapaParse
        Papa.parse(csvText, {
            header: true,
            skipEmptyLines: true,
            complete: function(results) {
                rawData = results.data;
                processData();
                updateMetrics();
                renderChart();
                renderTable(rawData);
                setupSearch();
            },
            error: function(error) {
                console.error("Error parsing CSV:", error);
                showError("Failed to parse data");
            }
        });
    } catch (error) {
        console.error("Error fetching data:", error);
        showError("Failed to load data from Google Sheets");
    }
}

// Process Data to extract department counts
function processData() {
    rawData.forEach(student => {
        const dept = student["DEPARTMENT"];
        // Only count if department exists and isn't empty string
        if (dept && dept.trim() !== '') {
           departmentCounts[dept] = (departmentCounts[dept] || 0) + 1;
        }
    });
}

// Update Top Metrics
function updateMetrics() {
    totalStudentsEl.textContent = rawData.length;
    totalDepartmentsEl.textContent = Object.keys(departmentCounts).length;
}

// Render Plotly Bar Chart
function renderChart() {
    chartLoader.style.display = "none";
    
    // Check if we have data to chart
    if(Object.keys(departmentCounts).length === 0) {
        document.getElementById('department-bar-chart').innerHTML = "<p style='text-align:center;color:var(--text-secondary);margin-top:2rem;'>No department data available to chart.</p>";
        return;
    }

    // Sort departments by count descending
    const sortedDepts = Object.keys(departmentCounts).sort((a,b) => departmentCounts[b] - departmentCounts[a]);
    const counts = sortedDepts.map(dept => departmentCounts[dept]);
    
    // Truncate long department names for better axis display
    const shortNames = sortedDepts.map(d => {
       if(d.length > 25) return d.substring(0,25) + "...";
       return d;
    });

    const trace = {
        x: shortNames,
        y: counts,
        text: counts.map(String),
        textposition: 'auto',
        hovertext: sortedDepts, // Show full name on hover
        type: 'bar',
        marker: {
            color: '#58a6ff',
            line: {
                color: '#8957e5',
                width: 1.5
            },
            opacity: 0.8
        }
    };

    const layout = {
        title: {
            text: 'Not Interested Students by Department',
            font: { family: 'Inter', size: 20, color: '#e6edf3' }
        },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: { family: 'Inter', color: '#e6edf3' },
        margin: { t: 60, b: 120, l: 60, r: 20 },
        xaxis: {
            tickangle: -45,
            showgrid: false,
            color: '#8b949e'
        },
        yaxis: {
            showgrid: true,
            gridcolor: 'rgba(48, 54, 61, 0.4)',
            color: '#8b949e',
            title: 'Number of Students'
        },
        hoverlabel: {
            bgcolor: '#1a1e27',
            bordercolor: 'rgba(48, 54, 61, 0.8)',
            font: { family: 'Inter', color: '#e6edf3' }
        }
    };

    const config = { responsive: true, displayModeBar: false };
    
    Plotly.newPlot('department-bar-chart', [trace], layout, config);
}

// Render Data Table
function renderTable(dataToRender) {
    tableLoader.style.display = "none";
    tableBody.innerHTML = "";
    
    if (dataToRender.length === 0) {
        tableBody.innerHTML = "<tr><td colspan='4' style='text-align: center; color: var(--text-secondary)'>No matching students found.</td></tr>";
        return;
    }

    dataToRender.forEach((student, index) => {
        // Handle potentially missing keys based on CSV headers
        const sNo = student["S.NO"] || (index + 1);
        const rollInfo = student["ROLL NUMBER"] || "-";
        const nameInfo = student["NAME OF THE STUDENT "] || student["NAME OF THE STUDENT"] || student["NAME"] || "Unknown";
        const deptInfo = student["DEPARTMENT"] || "-";

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${sNo}</td>
            <td><strong>${rollInfo}</strong></td>
            <td>${nameInfo}</td>
            <td><span style="color:var(--text-secondary)">${deptInfo}</span></td>
        `;
        tableBody.appendChild(tr);
    });
}

// Setup Search Functionality
function setupSearch() {
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        
        if (!term) {
            renderTable(rawData);
            return;
        }

        const filtered = rawData.filter(student => {
            const roll = (student["ROLL NUMBER"] || "").toString().toLowerCase();
            const name = (student["NAME OF THE STUDENT "] || student["NAME OF THE STUDENT"] || "").toLowerCase();
            const dept = (student["DEPARTMENT"] || "").toLowerCase();
            
            return name.includes(term) || roll.includes(term) || dept.includes(term);
        });

        renderTable(filtered);
    });
}

// Error Handling UI
function showError(message) {
    chartLoader.textContent = message;
    tableLoader.textContent = message;
    chartLoader.style.color = "red";
    tableLoader.style.color = "red";
}

// Start loading
document.addEventListener('DOMContentLoaded', initDashboard);
