# Train Braking Simulator

An educational simulator that demonstrates why trains require such long distances to come to a complete stop. By adjusting different physical parameters, users can explore how speed, mass, braking force, track inclination, and wheel–rail adhesion affect braking performance.

## Preview

![Train Braking Simulator](./docs/images/train-braking.png)

## Features

- **Interactive simulation:** Adjust physical parameters and calculate stopping distance and time.
- **Train animation:** Visualize the braking process through an animated representation of a train.
- **Data visualization:** Analyze velocity changes throughout the braking process using interactive charts.
- **Scenario presets:** Explore predefined situations and compare different braking conditions.
- **Physical modeling:** Account for braking response time, wheel–rail adhesion limits, and track inclination.
- **Input validation:** Validate simulation parameters and provide feedback for invalid values.

## Simulation Parameters

| Parameter | Unit | Supported Range |
|---|---|---|
| Initial speed | km/h | 10–200 |
| Total mass | tonnes | 50–2,000 |
| Total braking force | kN | 10–3,000 |
| Track inclination | ‰ | -60–60 |
| Adhesion coefficient | — | 0.03–0.4 |
| Braking response time | seconds | 0–10 |

The simulator uses illustrative adhesion coefficients of 0.15 for dry rails and 0.08 for wet rails.

## Technologies

| Technology | Purpose |
|---|---|
| Python | Simulation logic and backend |
| Flask | Web application and API |
| HTML5 | Application structure |
| CSS3 | Interface styling |
| JavaScript | Interactive features and animations |
| Chart.js | Data visualization |
| Pytest | Automated testing |

## Getting Started

### Requirements

- Python 3.11 or later
- pip

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/Lucenalitz/train-braking.git
   cd train-braking
   ```

2. Create a virtual environment:

   ```bash
   python -m venv .venv
   ```

3. Activate the environment:

   **Windows:**
   ```bash
   .venv\Scripts\activate
   ```

   **Linux / macOS:**
   ```bash
   source .venv/bin/activate
   ```

4. Install the dependencies:

   ```bash
   pip install -r requirements.txt
   ```

### Running the Application

Start the Flask development server:

```bash
python app.py
```

Open the application in your browser:

```text
http://127.0.0.1:5000
```

### Running Tests

Execute the automated tests with:

```bash
python -m pytest
```

## Educational Purpose

This project demonstrates the physical principles behind railway braking, particularly the relationship between velocity, deceleration, adhesion, and stopping distance.

**Disclaimer:** This simulator is intended exclusively for educational and demonstrative purposes. Its calculations should not be used for real railway operations or safety-critical decisions.
