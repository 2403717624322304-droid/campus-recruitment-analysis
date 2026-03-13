import pandas as pd
import plotly.express as px
import plotly.io as pio

# 1. Fetch data from Google Sheets
sheet_url = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQzuwPZ5meuuMBnEtgPxZIotlAKrzYmm2C4W9FWmF5amP5lJvsrcXmaINeJZ7dKlaJU5YopYovTa2pK/pub?gid=0&single=true&output=csv"
df = pd.read_csv(sheet_url)

# Clean up column names for easier access
df.columns = df.columns.str.strip()

# 2. Process data: Count by Department
dept_counts = df['DEPARTMENT'].value_counts().reset_index()
dept_counts.columns = ['Department', 'Count']

# Truncate long department names for better display on x-axis
dept_counts['Short_Dept'] = dept_counts['Department'].apply(lambda x: x[:25] + '...' if len(str(x)) > 25 else x)

# 3. Create Plotly Bar Chart
fig = px.bar(
    dept_counts, 
    x='Short_Dept', 
    y='Count', 
    hover_data={'Department': True, 'Short_Dept': False, 'Count': True},
    labels={'Short_Dept': 'Department', 'Count': 'Number of Students'},
    title='Not Interested Students by Department',
    color_discrete_sequence=['#58a6ff']
)

fig.update_layout(
    plot_bgcolor='rgba(0,0,0,0)',
    paper_bgcolor='rgba(0,0,0,0)',
    font=dict(family='Inter', color='#e6edf3', size=14),
    xaxis=dict(tickangle=-45, showgrid=False, color='#8b949e', title=''),
    yaxis=dict(showgrid=True, gridcolor='rgba(48, 54, 61, 0.4)', color='#8b949e'),
    margin=dict(t=60, b=120, l=60, r=20),
    hoverlabel=dict(bgcolor='#1a1e27', bordercolor='rgba(48, 54, 61, 0.8)', font=dict(family='Inter', color='#e6edf3'))
)

# Generate HTML string for the Plotly chart (include plotly.js from CDN)
chart_html = pio.to_html(fig, full_html=False, include_plotlyjs='cdn', div_id='department-bar-chart', config={'displayModeBar': False, 'responsive': True})

# 4. Generate HTML Table from DataFrame
# Let's create a custom HTML table for better styling
table_html = "<table id='students-table'>\n<thead>\n<tr><th>S.No</th><th>Roll Number</th><th>Name of the Student</th><th>Department</th></tr>\n</thead>\n<tbody>\n"
for index, row in df.iterrows():
    sno = row.get('S.NO', index + 1)
    roll = row.get('ROLL NUMBER', '-')
    name = row.get('NAME OF THE STUDENT', 'Unknown')
    dept = row.get('DEPARTMENT', '-')
    table_html += f"<tr><td>{sno}</td><td><strong>{roll}</strong></td><td>{name}</td><td><span style='color:var(--text-secondary)'>{dept}</span></td></tr>\n"
table_html += "</tbody>\n</table>"


# 5. Bring it all together in a single HTML template
css_styles = """
:root {
    --bg-color: #0d1117;
    --text-primary: #e6edf3;
    --text-secondary: #8b949e;
    --accent-blue: #58a6ff;
    --accent-blue-hover: #3182ce;
    --accent-purple: #8957e5;
    --glass-bg: rgba(22, 27, 34, 0.7);
    --glass-border: rgba(48, 54, 61, 0.6);
    --card-bg: rgba(26, 30, 39, 0.85);
    --font-main: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
* { margin: 0; padding: 0; box-sizing: border-box; }
body {
    background-color: var(--bg-color); color: var(--text-primary);
    font-family: var(--font-main); line-height: 1.6; min-height: 100vh;
    background-image: radial-gradient(circle at 15% 50%, rgba(88, 166, 255, 0.05), transparent 25%),
                      radial-gradient(circle at 85% 30%, rgba(137, 87, 229, 0.05), transparent 25%);
}
.dashboard-container { max-width: 1400px; margin: 0 auto; padding: 2rem; }
.header { text-align: center; margin-bottom: 3rem; }
.header h1 {
    font-size: 2.5rem; font-weight: 700;
    background: linear-gradient(135deg, var(--accent-blue) 0%, var(--accent-purple) 100%);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin-bottom: 0.5rem;
}
.header p { color: var(--text-secondary); font-size: 1.1rem; }
.metrics-row { display: flex; gap: 2rem; margin-bottom: 2rem; }
.metric-card {
    flex: 1; background: var(--card-bg); border: 1px solid var(--glass-border);
    border-radius: 12px; padding: 1.5rem; text-align: center;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); transition: transform 0.3s ease, box-shadow 0.3s ease;
}
.metric-card:hover { transform: translateY(-5px); box-shadow: 0 8px 15px rgba(0, 0, 0, 0.2); border-color: rgba(88, 166, 255, 0.3); }
.metric-card h3 { color: var(--text-secondary); font-size: 0.9rem; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 0.5rem; }
.metric-card p { font-size: 2.5rem; font-weight: 700; color: var(--text-primary); }
.main-content { display: flex; flex-direction: column; gap: 2rem; }
.glass-panel {
    background: var(--glass-bg); backdrop-filter: blur(10px);
    border: 1px solid var(--glass-border); border-radius: 16px; padding: 2rem;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
}
.table-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
.table-header h2 { font-size: 1.5rem; font-weight: 600; }
#search-input {
    background: rgba(13, 17, 23, 0.6); border: 1px solid var(--glass-border);
    color: var(--text-primary); padding: 0.75rem 1rem; border-radius: 8px;
    font-family: var(--font-main); width: 300px;
}
#search-input:focus { outline: none; border-color: var(--accent-blue); box-shadow: 0 0 0 2px rgba(88, 166, 255, 0.2); }
.table-wrapper { overflow-x: auto; border-radius: 8px; border: 1px solid var(--glass-border); background: rgba(13, 17, 23, 0.3); }
table { width: 100%; border-collapse: collapse; text-align: left; }
thead { background: rgba(30, 35, 45, 0.8); }
th { padding: 1rem; font-weight: 600; color: var(--text-secondary); font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid var(--glass-border); }
td { padding: 1rem; border-bottom: 1px solid var(--glass-border); font-size: 0.95rem; }
tbody tr:hover { background-color: rgba(255, 255, 255, 0.05); }
"""

# HTML Template
html_template = f"""
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Student Data Visualization Dashboard (Python Generated)</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        {css_styles}
    </style>
</head>
<body>
    <div class="dashboard-container">
        <header class="header">
            <h1>Not Interested Students Dashboard</h1>
            <p>Interactive overview by department (Generated with Python)</p>
        </header>

        <section class="metrics-row">
            <div class="metric-card">
                <h3>Total Students</h3>
                <p>{len(df)}</p>
            </div>
            <div class="metric-card">
                <h3>Total Departments</h3>
                <p>{len(dept_counts)}</p>
            </div>
        </section>

        <main class="main-content">
            <div class="glass-panel">
                {chart_html}
            </div>

            <div class="glass-panel">
                <div class="table-header">
                    <h2>Student List Directory</h2>
                    <input type="text" id="search-input" placeholder="Search by name, roll, dept...">
                </div>
                <div class="table-wrapper">
                    {table_html}
                </div>
            </div>
        </main>
    </div>

    <script>
        // Simple search functionality for the static HTML table
        document.getElementById('search-input').addEventListener('input', function(e) {{
            const term = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('#students-table tbody tr');
            
            rows.forEach(row => {{
                const text = row.textContent.toLowerCase();
                if(text.includes(term)) {{
                    row.style.display = '';
                }} else {{
                    row.style.display = 'none';
                }}
            }});
        }});
    </script>
</body>
</html>
"""

# Write to file
with open("dashboard_python.html", "w", encoding='utf-8') as f:
    f.write(html_template)

print("Dashboard successfully generated as dashboard_python.html")
