# Product Requirements Document

## Natural-Language Formula 1 Statistics Platform

**Working title:** F1 Info

**Date:** 17 July 2026

**Site:** https://f1info.online

---

# 1. Executive Summary

The product is a historical-first Formula 1 statistics platform for fans and serious F1 enthusiasts.

Users can ask natural-language questions ranging from simple records to highly specific comparisons, such as:

* Who has the fastest qualifying lap at Monza?
* Which driver performed best against their teammates across multiple eras?
* Who gained the most positions in wet races after starting outside the top ten?
* How did Ferrari compare with McLaren at high-speed circuits across different regulation eras?
* What would the championship standings look like if a driver had finished second instead of retiring?

Instead of presenting every answer through generic cards, tables, or charts, the platform selects a purpose-built visual template based on the type of statistic being shown.

The website will be primarily historical, while the homepage will be updated around the current race weekend using editorially selected comparisons, records, telemetry stories, strategy insights, and unusual statistics.

The LLM will interpret the user’s question and produce a structured query plan. It will not calculate statistics, generate arbitrary database queries, or invent answers. All calculations will be executed through deterministic and tested analytical functions.

---

# 2. Product Vision

## 2.1 Vision statement

Create the most visually distinctive and flexible Formula 1 statistics exploration platform, where fans can ask almost any supported F1 question and receive a trustworthy, explainable, and visually appropriate answer.

## 2.2 Core value proposition

> Ask Formula 1 anything.

The product combines:

1. Natural-language search
2. Historical and session-level F1 data
3. Cross-era comparison methods
4. Custom visualization templates
5. Transparent calculations and data limitations
6. Shareable result pages

## 2.3 Product positioning

The product is not intended to be:

* A conventional motorsport dashboard
* A collection of static record tables
* A race news website
* A live timing replacement
* A generic chatbot that answers F1 questions in text
* A betting or race prediction platform

It is a statistics engine and visual storytelling platform.

---

# 3. Problem Statement

Existing F1 statistics products commonly have four limitations:

### 3.1 Fixed navigation

Users must find a predefined page, select filters, and interpret a table or chart. They cannot easily ask a compositional question containing several conditions.

### 3.2 Limited visual language

Records, comparisons, race stories, telemetry, streaks, strategies, and championship scenarios are usually displayed using the same cards, charts, and tables.

### 3.3 Weak cross-era comparison

Raw totals are often used even though calendars, reliability, points systems, session formats, car performance, and competition levels have changed significantly.

### 3.4 Unclear data availability

A user is rarely told whether an answer comes from exact official results, detailed telemetry, a derived calculation, incomplete data, or an estimate.

The product will solve these problems through a capability-aware query engine, metric registry, era comparison system, and template-based presentation layer.

---

# 4. Target Audience

## 4.1 Primary users

### Curious F1 fan

Wants understandable answers without needing to understand APIs, telemetry, or statistical methods.

Example question:

> Was Alonso actually better than his teammates?

### F1 statistics enthusiast

Wants uncommon statistics, advanced filters, methodology details, and cross-era comparisons.

Example question:

> Which driver had the highest median qualifying percentile relative to the field between 1980 and 2000?

### Race-weekend fan

Visits after practice, qualifying, sprint sessions, or a race to understand what happened beyond the final classification.

Example question:

> Where did Norris lose time to Leclerc in qualifying?

## 4.2 Secondary users

* F1 content creators
* Student analysts
* Motorsport communities
* Journalists looking for supporting statistics
* Fans creating arguments or comparisons to share online

---

# 5. Product Principles

## 5.1 Every statistic deserves the correct visual form

A driver duel should not look like a leaderboard. A tyre strategy should not look like a championship trend. A lap comparison should not look like a record page.

## 5.2 The LLM interprets intent, not truth

The LLM may determine:

* What the user is asking
* Which entities are mentioned
* What filters appear to be intended
* Whether clarification is required
* Which registered metric and template may apply

The LLM may not:

* Invent numerical results
* Execute arbitrary code
* Create unrestricted database queries
* Select unsupported data
* Present estimates as facts

## 5.3 Ambiguity must be visible

The platform must never silently choose between materially different interpretations.

For example, “fastest lap at Monza” could mean:

* Fastest official race lap
* Fastest qualifying lap
* Fastest lap in any recorded session
* Fastest lap on the current circuit layout
* Fastest lap across every Monza layout

## 5.4 Cross-era comparisons must explain their assumptions

The user should be able to view both raw results and normalized results. The platform must clearly communicate what was adjusted and what could not be adjusted.

## 5.5 Waiting should feel intentional

Complex calculations may take several seconds. Instead of a generic spinner, the website should show an F1-themed loading sequence connected to actual backend stages.

## 5.6 Every result should be shareable

A successful query should create a stable public page containing:

* The interpreted question
* The result
* The selected visual template
* Applied filters
* Data sources
* Calculation version
* Methodology
* Creation date

## 5.7 Premium editorial design over dashboard density

The experience should resemble a premium motorsport magazine combined with race engineering visuals.

---

# 6. Product Scope

## 6.1 Historical scope

The product should support Formula 1 championship history from 1950 onward at the level permitted by available data.

FastF1 provides its most complete timing, weather, message, and telemetry support for sessions from 2018 onward. Its historical Jolpica integration supports race results, qualifying information, drivers, constructors, circuits, sprints, and standings from 1950 onward, although the exact availability of fields such as laps and pit stops differs by season and event.

## 6.2 Supported session types

The product should recognise and distinguish:

* Race
* Sprint
* Qualifying
* Sprint qualifying
* Sprint shootout
* Free Practice 1
* Free Practice 2
* Free Practice 3
* Pre-season testing
* Other supported testing sessions

FastF1 currently exposes session identifiers for practice, qualifying, sprint, sprint qualifying, and race sessions, while event metadata indicates the session format and whether detailed F1 API data is supported.

## 6.3 Analytical modes

Each query must be classified into one of three modes.

### Factual

Returns directly recorded or deterministically derived information.

Example:

> Who has the most wins from outside the top ten?

### Analytical

Uses a documented statistical definition to evaluate performance.

Example:

> Who was the most consistent driver in 2025?

### Simulation

Explores a hypothetical outcome using explicitly declared assumptions.

Example:

> What if Norris had finished second instead of retiring?

Simulation results must never appear with the same visual treatment or confidence label as factual results.

---

# 7. Data Source Strategy

## 7.1 FastF1

FastF1 will be the primary source for detailed session analysis.

Relevant data includes:

* Lap times
* Sector times
* Stints
* Tyre compounds
* Tyre age
* Pit entry and exit timing
* Speed traps
* Track status
* Session status
* Weather
* Race control messages
* Speed
* RPM
* Gear
* Throttle
* Brake
* DRS
* Track position

FastF1 telemetry can contain original car samples, original position samples, and artificially interpolated samples. This distinction must be retained for telemetry-sensitive calculations.

FastF1 is a Python package rather than a browser-facing application API. Session data can also be large and expensive to repeatedly load, so it should run behind a Python analytics service with persistent caching and preprocessed storage.

## 7.2 Jolpica F1

Jolpica will provide the historical foundation for:

* Drivers
* Constructors
* Circuits
* Races
* Race results
* Qualifying
* Sprint results
* Driver standings
* Constructor standings
* Laps where available
* Pit stops where available
* Result statuses

Jolpica is the open-source successor to Ergast and exposes separate endpoints for these datasets.

## 7.3 OpenF1

OpenF1 may be used as a supplementary source for recent race-weekend functionality.

Potential uses include:

* Recent telemetry
* Intervals
* Live or recent positions
* Starting grids
* Stints
* Team radio metadata
* Race control
* Overtake events

Its free historical data begins with the 2023 season. Real-time data requires a paid plan. Its overtake endpoint may be incomplete and includes position changes caused by pit stops or post-race penalties, so the data cannot automatically be labelled as pure on-track overtaking.

OpenF1 should remain optional until its licence and intended usage are reviewed for the final deployment model. Its published material describes non-commercial and fan-engagement limitations.

## 7.4 FIA documents

FIA documents may be used for verification and manually curated metadata, including:

* Final classifications
* Starting grids
* Deleted laps
* Penalties
* Stewards' decisions
* Entry lists
* Race director notes
* Circuit notes
* Power unit changes

The FIA document system publishes classifications and event decisions, but ingestion and republication must respect the copyright and usage conditions attached to individual documents.

## 7.5 Manually maintained data

Some product capabilities require a curated internal dataset:

* Circuit layout versions
* Named corners and telemetry boundaries
* Street circuit classification
* Circuit characteristic classification
* Regulation eras
* Constructor and team lineage
* Driver aliases
* Wet, mixed, and dry race classification
* Major rule and scoring changes
* Known source-data errors
* Human-reviewed historic events
* Track configuration changes

---

# 8. Data Architecture

The system should distinguish four different knowledge and storage layers.

## 8.1 Data Capability Knowledge Base

This describes what data exists and what can be calculated.

It does not primarily store the full F1 dataset.

Each capability record should contain:

* Source
* Dataset
* Earliest supported season
* Latest supported season
* Supported session types
* Supported granularity
* Available fields
* Known missing fields
* Reliability level
* Update delay
* Rate limits
* Licensing restrictions
* Required join keys
* Supported metrics
* Supported templates
* Valid fallback sources
* Known source bugs
* Last audited date

Example:

```json
{
  "capability_id": "fastf1.telemetry.car_data",
  "source": "fastf1",
  "season_start": 2018,
  "session_types": [
    "practice",
    "qualifying",
    "sprint",
    "race"
  ],
  "requires_f1_api_support": true,
  "fields": [
    "speed",
    "rpm",
    "gear",
    "throttle",
    "brake",
    "drs"
  ],
  "supported_templates": [
    "telemetry_lap_comparison",
    "corner_microscope",
    "track_dominance_map"
  ],
  "confidence": "source-dependent"
}
```

## 8.2 Metric Definition Registry

This defines exactly what each statistic means and how it is calculated.

Each metric must contain:

* Metric id
* Display name
* Description
* Formula
* Required data
* Inclusion rules
* Exclusion rules
* Session scope
* Historical scope
* Cross-era compatibility
* Minimum sample size
* Supported normalization methods
* Valid templates
* Metric version

Separate metric definitions must exist for concepts that sound similar.

For example:

* `race_fastest_lap`
* `qualifying_fastest_lap`
* `session_absolute_fastest_lap`
* `circuit_layout_race_record`
* `circuit_layout_qualifying_record`

## 8.3 Entity and Era Ontology

This layer resolves names, aliases, identities, teams, circuits, layouts, and eras.

It should answer questions such as:

* Does “Schumacher” mean Michael or Mick?
* Does “Red Bull” include Toro Rosso or Racing Bulls?
* Does “Mercedes” mean the constructor or every Mercedes-powered car?
* Which Silverstone layout should be used?
* Which regulation era contains a season?
* Was a race considered wet, mixed, or dry?

## 8.4 Statistics Warehouse

The warehouse stores the actual normalized F1 data and derived aggregates.

Recommended separation:

* PostgreSQL for entities, events, results, metric definitions, query metadata, and aggregates
* Parquet files or object storage for detailed laps and telemetry
* Redis for query cache and worker state
* Search index or embeddings for aliases, metric discovery, and capability retrieval

The capability knowledge base does not remove the need for a structured statistics database.

---

# 9. Entity Resolution

## 9.1 Driver identity

Every driver must receive a permanent internal identifier.

The following must not be used as the canonical key:

* Car number
* Driver abbreviation
* Surname
* Display name

Car number must be stored as a contextual attribute connected to a season, event, session, or entry.

Recommended model:

```text
Driver
  driver_uuid
  canonical_name
  date_of_birth
  nationality
  external_ids

DriverAlias
  driver_uuid
  alias
  alias_type
  valid_from
  valid_to

DriverEntry
  driver_uuid
  season
  event
  session
  constructor_uuid
  car_number
  abbreviation
```

## 9.2 Constructor and team identity

The platform must separate:

* Constructor
* Entrant
* Team brand
* Power unit supplier
* Season-specific team entry
* Organisational lineage

Users should be able to choose whether a comparison follows:

* Exact constructor identity
* Team lineage
* Current brand lineage
* Power unit supplier

## 9.3 Circuit identity

Circuit comparisons must use a `circuit_layout_id`, not only a circuit name.

A layout record should contain:

* Circuit
* Layout version
* Active years
* Length
* Corner definitions
* Sector boundaries
* Major configuration changes
* Comparable predecessor or successor layouts

---

# 10. Cross-Era Comparison Framework

Cross-era comparison is a core product capability and must be supported from the MVP.

## 10.1 Comparison modes

### Raw mode

Uses original totals and recorded values.

Examples:

* Wins
* Podiums
* Pole positions
* Fastest laps
* Points
* Starts

### Opportunity-adjusted mode

Accounts for differences in opportunity.

Examples:

* Wins per start
* Podiums per classified finish
* Poles per qualifying appearance
* Points as a percentage of maximum available points
* Team points share
* Fastest laps per eligible race

### Field-relative mode

Measures performance relative to the competition in the same event or season.

Examples:

* Qualifying percentile
* Finishing percentile
* Median gap to field
* Position gained relative to grid
* Percentage of teammates beaten

### Teammate-relative mode

Uses the teammate as a partial control for car performance.

Examples:

* Median qualifying gap to teammate
* Race head-to-head
* Points share within the team
* Finishing position difference
* Reliability-adjusted head-to-head

### Era-normalized mode

Normalizes a driver or team against the distribution from the relevant season or regulation era.

Potential methods include:

* Season percentile
* Within-season z-score
* Performance relative to field median
* Performance relative to teammate
* Points percentage rather than raw points
* Rate statistics rather than totals

## 10.2 Cross-era result presentation

Every cross-era result should contain:

* Raw comparison
* Normalized comparison
* Data coverage indicator
* Sample sizes
* Regulation eras included
* Points systems included
* Calendar lengths
* Reliability handling
* Circuit-layout handling
* Known limitations

## 10.3 Restrictions

The platform should not produce a single definitive “greatest driver” score by default.

Composite scores may be introduced later, but users must be able to inspect:

* Component metrics
* Weighting
* Normalization
* Missing data
* Sensitivity to different assumptions

---

# 11. Search Experience

## 11.1 Primary search interface

The primary homepage element is a large natural-language search bar.

Example placeholder rotation:

* Compare Senna and Schumacher across their strongest seasons
* Who was fastest through Copse last weekend?
* Find races where both Ferrari drivers started outside the top ten
* Which champion relied least on the fastest car?
* Show the closest teammate battles in F1 history

## 11.2 Autocomplete

Autocomplete should combine four suggestion types.

### Entity suggestions

* Drivers
* Teams
* Constructors
* Circuits
* Races
* Seasons
* Regulation eras

### Metric suggestions

* Wins
* Race pace
* Qualifying gap
* Tyre degradation
* Fastest lap
* Consistency
* Reliability
* Positions gained

### Constraint suggestions

* In wet races
* As teammates
* At street circuits
* Since 2018
* Before 2000
* When both drivers finished
* During sprint weekends
* On the same tyre compound

### Complete query suggestions

Suggestions generated from:

* Editorial prompts
* Popular searches
* Previously successful query patterns
* Entity context
* Current race weekend
* Capability knowledge base

Autocomplete should avoid recommending a question that the current data cannot reasonably answer.

## 11.3 Query interpretation box

After submission, the result page should show a small editable interpretation box.

Example:

> **Interpreted as:** Charles Leclerc versus Lando Norris, qualifying sessions, 2019 to 2026, fastest valid lap per event, only events where both participated.

Editable properties:

* Entities
* Date range
* Sessions
* Conditions
* Metric
* Normalization
* Circuit scope
* Race format
* Data quality threshold

## 11.4 Conversational refinement

Users may refine an existing result using natural language.

Examples:

* Only count races where both finished.
* Separate wet and dry races.
* Use qualifying percentile instead.
* Show raw values too.
* Exclude sprint races.
* Compare only their first five seasons.
* Use their strongest teammate season.

The system should preserve context from the current query.

## 11.5 Ambiguity resolution

The product should ask a targeted clarification only when different interpretations would materially change the result.

Example:

> Which Mercedes do you mean?

* Mercedes works team
* Mercedes-powered constructors
* Mercedes team lineage
* Exact constructor entry

## 11.6 Unsupported queries

An unsupported query should not produce a generic error.

The system should return:

1. What was understood
2. What data is missing
3. Why the exact statistic cannot be calculated
4. The closest supported alternative
5. A suggested reformulation

Example:

> Exact historic on-track overtakes are not consistently available for this period. I can compare start-to-finish positions gained instead.

## 11.7 Search quality labels

Each query result should be assigned one of the following:

* Exact
* Deterministically derived
* Normalized
* Model-assisted estimate
* Simulation
* Partial data
* Unsupported

---

# 12. Query Processing Pipeline

## 12.1 End-to-end flow

```text
Natural-language query
        |
Query preprocessing
        |
Entity and alias resolution
        |
Intent extraction
        |
Ambiguity detection
        |
Capability knowledge-base lookup
        |
Metric selection
        |
Data-source planning
        |
Deterministic calculation
        |
Result validation
        |
Template selection
        |
Grounded explanation generation
        |
Caching and share-page creation
```

## 12.2 Structured query plan

The LLM should return a validated structure similar to:

```json
{
  "query_mode": "analytical",
  "metric_id": "qualifying_head_to_head",
  "entities": [
    {
      "type": "driver",
      "canonical_id": "driver_leclerc"
    },
    {
      "type": "driver",
      "canonical_id": "driver_norris"
    }
  ],
  "timeframe": {
    "start_year": 2019,
    "end_year": 2026
  },
  "sessions": [
    "qualifying",
    "sprint_qualifying"
  ],
  "filters": {
    "both_participated": true,
    "valid_laps_only": true
  },
  "normalization": "raw_and_field_relative",
  "template_candidates": [
    "driver_duel",
    "trend"
  ],
  "ambiguities": [],
  "required_capabilities": [
    "qualifying_results",
    "lap_timing"
  ]
}
```

## 12.3 Analytical operator registry

The backend should expose approved analytical operations:

* Count
* Sum
* Minimum
* Maximum
* Mean
* Median
* Percentile
* Distribution
* Ranking
* Head-to-head
* Streak
* Progression
* Trend
* Conditional filtering
* Similarity
* Anomaly detection
* Normalization
* Scenario simulation

The LLM may compose registered operations but may not generate arbitrary executable Python.

## 12.4 Claim grounding

Every numerical statement shown to the user must reference a value returned by the analytics service.

Generated explanations should use named result fields such as:

```json
{
  "winner": "Charles Leclerc",
  "head_to_head_wins": 71,
  "head_to_head_losses": 54,
  "median_gap_seconds": -0.084,
  "sessions_included": 125
}
```

The explanation generator may verbalize these values but may not introduce an unsupported number.

---

# 13. Template Selection System

A query does not always need exactly one isolated template.

Each result page may contain:

* One primary template
* Zero to three supporting modules
* A methodology section
* Related result suggestions

The template registry should define:

* Template id
* Supported query shapes
* Required data fields
* Optional fields
* Minimum sample size
* Entity limits
* Historical compatibility
* Cross-era compatibility
* Mobile fallback
* Accessibility fallback
* Static sharing representation
* Invalid-data fallback

The LLM may recommend a template, but the backend must validate that all required fields exist.

---

# 14. Visual Template Roadmap

## 14.1 MVP templates

The MVP contains ten templates because cross-era comparisons require more than the original eight-template scope.

### 1. Single Record

**Purpose:** Show one major record or extreme value.

**Queries:**

* Fastest race lap at Monza
* Highest qualifying speed
* Most points without a victory
* Youngest race winner

**Visual concept:** A large pit-board-style result with driver, car number, team, circuit layout, session, year, and gap to the next result.

**Data level:** Historical results or detailed session data.

---

### 2. Record Progression

**Purpose:** Show how a record changed over time.

**Queries:**

* Progression of the Monza qualifying record
* Youngest winner record over time
* Highest season points total by year

**Visual concept:** A racing line where each new holder overtakes the previous holder.

**Cross-era requirements:** Regulation markers, circuit layout markers, points-system indicators.

---

### 3. Driver Duel

**Purpose:** Compare two drivers across one or more seasons or eras.

**Queries:**

* Hamilton versus Schumacher
* Verstappen versus Senna by career percentile
* Leclerc versus Norris at street circuits

**Visual concept:** Two driver lanes meeting at a central comparison line.

**Modules:**

* Wins
* Podiums
* Qualifying
* Race finishes
* Field-relative performance
* Consistency
* Reliability
* Teammate-relative performance

**Data level:** Basic historical results or detailed post-2018 timing.

---

### 4. Teammate Battle

**Purpose:** Compare drivers when they shared the same team.

**Queries:**

* Hamilton versus Rosberg as teammates
* Alonso versus every teammate
* Closest teammate battle in 2025

**Visual concept:** A split garage showing both sides of the team.

**Modules:**

* Qualifying head-to-head
* Median qualifying gap
* Race head-to-head
* Points share
* Reliability-adjusted finishes
* Trend across the season

---

### 5. Team Duel

**Purpose:** Compare constructors, team entries, or team lineages.

**Queries:**

* Ferrari versus McLaren across all eras
* Red Bull versus Mercedes since 2014
* Which team improved more during 2025?

**Visual concept:** Two development paths resembling upgrade timelines.

**Required scope control:**

* Exact constructor
* Team lineage
* Brand lineage
* Power unit comparison

---

### 6. Leaderboard

**Purpose:** Rank drivers, teams, circuits, races, or seasons.

**Queries:**

* Most wins from outside the top five
* Best qualifying percentile
* Most consistent drivers
* Highest teammate points share

**Visual concept:** A starting grid rather than a conventional table.

**Supporting functionality:**

* Sort
* Filter
* Minimum sample threshold
* Raw versus normalized mode
* Expandable methodology

---

### 9. Race Story

**Purpose:** Explain the progression of a race.

**Queries:**

* What happened in the 2025 British Grand Prix?
* How did a driver lose the lead?
* Which laps changed the race?

**Visual concept:** A scrubbable lap timeline containing position changes, pit stops, compounds, safety-car periods, retirements, and lead changes.

**Historical fallback:** Classification, grid, lap position, pit stop, and result data where available.

---

### 12. Telemetry Lap Comparison

**Purpose:** Compare two or more laps in detail.

**Queries:**

* Compare the pole laps
* Where did Norris gain time?
* Who braked later into turn one?

**Visual concept:**

* Animated circuit map
* Speed trace
* Throttle trace
* Brake trace
* Gear
* DRS
* Cumulative delta

**Restrictions:** Available only where compatible telemetry exists.

---

### 15. Tyre Strategy

**Purpose:** Explain stints, tyre use, pit windows, and degradation.

**Queries:**

* Compare Ferrari and McLaren tyre strategy
* Who extended the medium stint longest?
* Was the undercut effective?

**Visual concept:** Tyre-shaped stint bands spanning race laps.

**Modules:**

* Compound
* Tyre age
* Pit timing
* Lap-time trend
* Traffic estimate
* Safety-car context
* Degradation estimate

---

### 21. Condition Finder

**Purpose:** Answer highly specific multi-condition queries.

**Queries:**

* Races where both Ferraris started outside the top ten and scored
* Drivers who won without leading at halfway
* Wet races where the polesitter missed the podium

**Visual concept:** Results passing through sequential filter gates until only matching events remain.

**Importance:** This is the primary template for demonstrating the platform’s unusual-query capability.

---

## 14.2 Version 1.1 templates

### 7. Streak

Shows consecutive wins, points finishes, teammate victories, finishes, poles, or other repeated events.

**Visual:** Illuminated start lights or uninterrupted circuit segments.

---

### 8. Trend

Shows how a metric changes across races, seasons, or eras.

**Visual:** Telemetry-inspired ribbon with regulation and event markers.

---

### 10. Position Evolution

Shows driver positions throughout a race.

**Visual:** Flowing driver paths across laps, with pits, retirements, and safety-car periods.

---

### 11. Qualifying Shootout

Compares qualifying laps, sectors, track evolution, and theoretical best laps.

**Visual:** Sector map combined with a lap-delta ribbon.

---

### 16. Race-Pace Distribution

Compares representative race pace rather than only the fastest lap.

**Visual:** Driver racing lines containing lap-time distributions.

**Required filtering:** Pit laps, safety-car laps, in-laps, out-laps, major traffic, invalid laps, and obvious anomalies.

---

### 19. Championship Momentum

Shows points progression and championship lead changes.

**Visual:** Drivers moving along a championship circuit after each round.

---

### 24. How Rare Is This?

Shows how frequently an event has occurred.

**Queries:**

* How rare is winning from tenth?
* How often do both teammates retire?
* How unusual was this podium?

**Visual:** One highlighted event within the full comparable historical population.

---

## 14.3 Version 2 templates

### 13. Corner Microscope

Analyzes one named corner or circuit segment.

**Metrics:**

* Braking point
* Entry speed
* Minimum speed
* Throttle pickup
* Exit speed
* Time gained

Requires curated corner definitions and telemetry boundaries.

---

### 14. Track Dominance Map

Colours portions of a circuit according to which driver or team was faster.

Selecting a segment reveals the supporting telemetry.

---

### 17. Weather Impact

Shows performance changes across dry, wet, or changing conditions.

**Queries:**

* Who improved most when rain began?
* Dry versus wet qualifying performance
* Track temperature versus tyre degradation

---

### 18. Reliability

Compares mechanical results, retirements, classified finishes, and lost opportunities.

Detailed failure-cause analysis may require manually classified data beyond standard result statuses.

---

### 20. Circuit Profile

Creates an editorial dossier for a circuit or layout.

Potential elements:

* Average speed
* Full-throttle percentage
* Braking intensity
* Tyre degradation
* Qualifying importance
* Historical winners
* Team specialists
* Driver specialists
* Layout history

---

## 14.4 Future and experimental templates

### 22. Anomaly

Finds statistically unusual laps, races, results, strategies, or performances.

The exact anomaly definition must always be displayed.

---

### 23. Similarity

Finds drivers, circuits, races, seasons, or performances with similar statistical profiles.

Requires a versioned feature-engineering and similarity model.

---

### 25. Scenario

Explores hypothetical outcomes.

**Queries:**

* What if a driver had finished second?
* What results are required to win the championship?
* What if the safety car had not occurred?

**Visual:** Branching racing lines representing different possible outcomes.

All scenario results must be labelled as simulations.

---

# 15. Homepage Requirements

## 15.1 Hero section

The homepage opens with an F1 car passing through the background.

Its light trail or aerodynamic wake should transition into the search interface.

Suggested headline:

> Ask Formula 1 anything.

Suggested supporting text:

> From championship records to strangely specific lap-seven tyre statistics.

## 15.2 Current race-weekend mode

The homepage should automatically enter race-weekend context based on the current event, but the content will be editorially controlled during the MVP.

Possible stages:

### Before the weekend

* Circuit profile
* Historic records
* Previous winners
* Team form
* Record under threat
* Expected teammate battles

### After practice

* Fastest sectors
* Long-run pace
* Tyre behaviour
* Top speeds
* Most improved team
* Unusual telemetry observations

### After qualifying

* Qualifying shootout
* Teammate gaps
* Theoretical best laps
* Grid anomalies
* Track evolution
* Pole lap comparison

### After sprint or race

* Race story
* Strategy comparison
* Position gains
* Best stint
* Fastest race pace
* Reliability impact
* Championship momentum

## 15.3 Homepage modules

### The Paddock Is Asking

Successful or editorially selected queries appear as a moving timing tower.

### Duel of the Weekend

A full-width driver or team comparison using the relevant duel template.

### Record Under Threat

Shows a circuit or season record and active drivers approaching it.

### Weekend Pulse

A collection of current-weekend insights, each using its own visual language.

### People Actually Searched This

Displays unusual supported questions to demonstrate search flexibility.

### Rewind

A weekly historical race story.

### Across the Eras

A featured normalized comparison between drivers, teams, or seasons.

### Circuit Dossier

A visually rich introduction to the current venue.

## 15.4 Editorial administration

An internal admin interface should allow editors to:

* Select the current event
* Pin searches
* Select homepage modules
* Reorder modules
* Preview templates
* Add contextual copy
* Schedule publication
* Remove invalid or stale results
* Recompute a result
* Lock a calculation version

Automatic trending content can be introduced after sufficient search volume exists.

---

# 16. Result Page Structure

Every result page should contain the following sections.

## 16.1 Result hero

Contains:

* Main answer
* Core visual
* Entity names
* Date or era scope
* Result type label
* Confidence label

## 16.2 Interpretation box

Shows exactly how the question was understood.

## 16.3 Main template

Displays the purpose-built visualization.

## 16.4 Supporting insights

Contains no more than three secondary observations.

## 16.5 Refine this result

A natural-language input for follow-up changes.

## 16.6 Methodology drawer

Contains:

* Metric definition
* Formula
* Sessions included
* Sessions excluded
* Sample size
* Source coverage
* Normalization
* Known limitations
* Calculation version

## 16.7 Related questions

Suggestions should be generated from the current result structure rather than generic popularity.

## 16.8 Sharing controls

Users should be able to:

* Copy the page link
* Generate a social preview
* Export a static image
* Copy a short textual summary
* Copy the interpreted query

---

# 17. Shareable Result Pages

Each result should receive:

* Unique result id
* Human-readable slug
* Original query
* Structured query plan
* Calculation version
* Data version
* Creation timestamp
* Last recomputed timestamp
* Public visibility status

Example route:

```text
/stats/hamilton-vs-schumacher-era-adjusted-qualifying
```

A shared result must remain stable even when underlying data or metric definitions change.

When a newer calculation exists, the page should display:

> A newer version of this result is available.

---

# 18. F1 Loading Experience

The loading sequence should represent actual backend progress where possible.

Potential stages:

1. Identifying drivers and teams
2. Checking historical coverage
3. Loading session data
4. Applying filters
5. Calculating sectors
6. Applying era normalization
7. Verifying the result
8. Preparing the visual

Visual concepts:

* Cars forming on the grid
* Five lights illuminating
* A tyre-change animation
* A car passing through timing sectors
* A telemetry trace being drawn
* A circuit outline being completed

Requirements:

* Never display fake completion percentages
* Show the active processing stage
* Allow the user to leave and return to the result
* Cache completed calculations
* Provide a reduced-motion option
* Provide a skip-animation option
* Display a meaningful fallback when a calculation fails

---

# 19. Functional Requirements

## 19.1 Search

**FR-S01:** Users can submit a natural-language F1 statistics query.

**FR-S02:** Search resolves driver, team, constructor, circuit, event, season, and era aliases.

**FR-S03:** Search supports typographical errors and common nicknames.

**FR-S04:** Search provides entity, metric, filter, and complete-query autocomplete.

**FR-S05:** Search shows an editable interpretation box.

**FR-S06:** Search supports conversational refinements.

**FR-S07:** Search identifies ambiguity before calculation.

**FR-S08:** Search returns a supported alternative when exact calculation is impossible.

**FR-S09:** Search distinguishes factual, analytical, and simulation queries.

**FR-S10:** Search supports all recognised session types when the required data exists.

## 19.2 Data and calculations

**FR-D01:** Every calculation uses a registered metric definition.

**FR-D02:** Every metric declares its required capabilities.

**FR-D03:** The system verifies session-level data availability before executing a calculation.

**FR-D04:** The system records all included and excluded observations.

**FR-D05:** Data-source priority is deterministic and versioned.

**FR-D06:** Known source-data issues can be manually registered.

**FR-D07:** Cross-era calculations expose raw and normalized results.

**FR-D08:** Detailed telemetry calculations retain sample-source information.

**FR-D09:** The system applies minimum sample-size rules.

**FR-D10:** Calculation outputs are covered by automated tests.

## 19.3 LLM safety and grounding

**FR-A01:** The LLM returns a typed query plan.

**FR-A02:** The LLM cannot execute arbitrary code.

**FR-A03:** The LLM cannot directly access production credentials.

**FR-A04:** Every numerical claim must match a calculation output field.

**FR-A05:** Unsupported claims fail validation before display.

**FR-A06:** Low-confidence interpretation triggers clarification or a partial-result warning.

## 19.4 Templates

**FR-V01:** Every successful query receives one validated primary template.

**FR-V02:** A result may include up to three supporting modules.

**FR-V03:** Every template has a static sharing fallback.

**FR-V04:** Every template has an accessible non-animated representation.

**FR-V05:** Templates must declare required data fields.

**FR-V06:** Missing optional fields must not break rendering.

## 19.5 Homepage

**FR-H01:** Editors can pin successful queries.

**FR-H02:** Editors can select and order homepage sections.

**FR-H03:** Homepage content can be scoped to the current race weekend.

**FR-H04:** Homepage results can be recomputed after a session.

**FR-H05:** Automatically generated popularity sections remain disabled until sufficient usage exists.

## 19.6 Sharing

**FR-SH01:** Every successful result receives a public link.

**FR-SH02:** Shared pages include the interpretation and methodology.

**FR-SH03:** Shared results retain their original calculation version.

**FR-SH04:** Users can export a static social image.

---

# 20. Non-Functional Requirements

## 20.1 Performance targets

* Autocomplete response under 200 milliseconds at the 95th percentile
* Search acknowledgment under 500 milliseconds
* Cached result load under 2 seconds at the 95th percentile
* Precomputed result generation under 5 seconds
* Uncached detailed calculation target under 45 seconds
* Hard calculation timeout of 120 seconds
* Homepage largest contentful paint target under 2.5 seconds on a typical broadband connection

## 20.2 Reliability

* Calculation jobs must be retryable
* Failed API requests must not create partial public results
* Source outages should fall back to cached data where valid
* Every result must record its source freshness
* Data ingestion must be idempotent

## 20.3 Accessibility

* Target WCAG 2.2 AA
* Full keyboard navigation
* Reduced-motion support
* Text alternatives for visual comparisons
* Charts must not depend only on colour
* Screen-reader summaries for every result
* Sufficient text contrast

## 20.4 Browser support

Support the latest two stable versions of:

* Chrome
* Edge
* Firefox
* Safari

## 20.5 Security

* Validate all structured LLM output
* Maintain an allowlist of analytical operators
* Prevent arbitrary query execution
* Apply request limits to expensive calculations
* Sanitize public query titles and slugs
* Separate public result data from internal worker state
* Log administrative changes

---

# 21. Recommended Technical Architecture

## 21.1 Frontend

Recommended:

* Next.js
* TypeScript
* React
* SVG and Canvas for most visualizations
* WebGL only for selected hero or track experiences
* Framer Motion or equivalent animation layer
* Server-rendered public result pages for SEO and sharing

## 21.2 Backend

Recommended:

* FastAPI
* Python analytics service
* FastF1
* Pandas
* NumPy
* SciPy where required
* Pydantic for query and result validation

## 21.3 Workers

Use a job queue for:

* Uncached FastF1 session loading
* Telemetry processing
* Historical backfills
* Result recomputation
* Social-image generation
* Capability audits

Possible implementations:

* Celery
* Dramatiq
* RQ
* Temporal for a larger production system

## 21.4 Storage

### PostgreSQL

Store:

* Entities
* Aliases
* Events
* Sessions
* Results
* Capability records
* Metric definitions
* Query plans
* Public result metadata
* Editorial configuration

### Object storage

Store:

* Raw session files
* Parquet lap datasets
* Telemetry datasets
* Generated images
* FIA reference documents where legally permitted
* Data snapshots

### Redis

Store:

* Result cache
* Autocomplete cache
* Job status
* Rate-limit counters
* Temporary conversation context

---

# 22. Data Ingestion and Audit Workflow

## 22.1 Initial backfill

### Historical layer

* Import seasons, races, drivers, constructors, circuits, standings, qualifying, sprint, and results
* Build entity aliases
* Build team and constructor lineages
* Audit endpoint-specific coverage by season

### Detailed layer

* Import supported FastF1 sessions from 2018 onward
* Store lap and session summaries
* Precompute common metrics
* Load telemetry only when required or selected for precomputation

## 22.2 Race-weekend workflow

After every session:

1. Detect session completion
2. Load available timing data
3. Validate driver and session metadata
4. Store normalized laps
5. Compute editorial metric candidates
6. Flag unusual results
7. Generate preview templates
8. Allow editor selection
9. Publish selected homepage content

## 22.3 Capability audit

A scheduled audit should test each event and session for:

* Session availability
* Lap timing availability
* Telemetry availability
* Weather availability
* Race control availability
* Tyre data availability
* Sector completeness
* Position data completeness
* Results availability

The audit updates the capability knowledge base.

---

# 23. Data Quality Rules

Each calculation should apply relevant validation.

Examples:

* Exclude deleted laps where required
* Exclude inaccurate laps where FastF1 marks them as unreliable
* Distinguish pit laps from representative laps
* Distinguish classified finishes from actual finishes
* Detect missing drivers
* Validate lap counts
* Preserve original and corrected values
* Detect circuit-layout mismatches
* Avoid merging sprint and race results unless requested
* Separate qualifying formats by era
* Record whether interpolated telemetry contributed to the result
* Flag insufficient sample sizes
* Do not assume that every position change is an on-track overtake

---

# 24. Design Direction

## 24.1 Visual identity

The visual system should combine:

* Premium motorsport editorial design
* Carbon, metal, track surface, paint, and tyre textures used sparingly
* Large typography
* Purposeful motion
* Generous negative space
* Circuit geometry
* Timing lines
* Grid markings
* Pit boards
* Telemetry forms

## 24.2 F1-inspired component system

Components should be inspired by F1 concepts without copying official broadcast graphics.

Examples:

* Tabs represented as session selectors
* Filter progress represented as timing sectors
* Loading represented as starting lights
* Ranking represented as a grid
* Stints represented through tyre bands
* Comparison selectors represented as garage bays
* Methodology represented as an engineer notes panel
* Alerts represented as race-control messages

## 24.3 Motion rules

Motion should communicate:

* Progress
* Comparison
* Position change
* Time gained
* Time lost
* Historical progression

Motion should not exist solely as decoration.

---

# 25. Analytics and Success Metrics

## 25.1 North-star metric

**Useful result rate**

Percentage of submitted queries that produce a result the user accepts without abandoning, immediately reformulating from failure, or reporting as incorrect.

## 25.2 Product metrics

* Query success rate
* Exact-answer rate
* Derived-answer rate
* Unsupported-query rate
* Clarification rate
* Result refinement rate
* Share rate
* Related-query engagement
* Homepage-to-search conversion
* Successful unusual-query rate
* Return usage during race weekends

## 25.3 Quality metrics

* Entity-resolution accuracy
* Intent-classification accuracy
* Metric-selection accuracy
* Template-selection accuracy
* Calculation test pass rate
* Unsupported numeric claim rate
* Cross-era methodology coverage
* Capability knowledge-base accuracy

## 25.4 MVP targets

* At least 500 benchmark natural-language queries
* At least 90 percent correct entity and intent resolution on the benchmark
* At least 99 percent correctness for deterministic metric test cases
* At least 75 percent useful-result rate for supported benchmark queries
* Less than 10 percent unsupported-query rate within defined MVP scope
* Zero knowingly ungrounded numerical claims
* At least 5 percent of successful results shared or exported

---

# 26. MVP Definition

The MVP is complete when the product supports:

* Historical basic results from 1950 onward where source data exists
* Detailed timing analysis from 2018 onward where F1 API data is supported
* Race, sprint, qualifying, sprint qualifying, and practice scopes
* Driver identity independent from car number
* Constructor and team lineage handling
* Circuit layout versions
* Natural-language search
* Coverage-aware autocomplete
* Editable interpretation box
* Conversational refinement
* Capability knowledge base
* Metric registry
* Raw and normalized cross-era comparisons
* Ten MVP templates
* F1-themed job-state loading
* Methodology and source display
* Stable shareable result pages
* Editorial race-weekend homepage
* Admin content controls
* Benchmark and calculation test suite

---

# 27. Explicit MVP Exclusions

The following are excluded from the initial MVP:

* Native mobile applications
* User accounts
* User collections
* Comments
* Public profiles
* Fully automated homepage popularity
* Real-time live timing
* Live team radio playback
* Betting integrations
* User-generated metric code
* Arbitrary Python execution
* Composite greatest-of-all-time score
* Automatic historic penalty-document extraction
* Full race outcome prediction
* Safety-car counterfactual simulation

---

# 28. Delivery Roadmap

## Phase 0: Data feasibility

* Build capability knowledge-base schema
* Audit Jolpica coverage
* Audit FastF1 coverage from 2018 onward
* Establish entity model
* Establish circuit-layout model
* Define first 30 metrics
* Create benchmark query dataset

## Phase 1: Query foundation

* Natural-language parser
* Entity resolution
* Metric registry
* Query planner
* Deterministic analytical operators
* Calculation validation
* Basic result payload

## Phase 2: MVP visualization

* Implement ten MVP templates
* Implement interpretation box
* Implement methodology drawer
* Implement conversational refinement
* Implement sharing
* Implement loading experience

## Phase 3: Editorial homepage

* Race-weekend event context
* Admin controls
* Featured queries
* Weekend Pulse
* Duel of the Weekend
* Record Under Threat
* Rewind

## Phase 4: Version 1.1

* Seven additional templates
* Improved race pace
* Championship momentum
* Rarity analysis
* Query analytics
* Early automated popular-search modules

## Phase 5: Version 2

* Corner definitions
* Track dominance
* Weather analysis
* Reliability classification
* Circuit profiles
* Optional OpenF1 integration

## Phase 6: Experimental intelligence

* Anomaly detection
* Similarity engine
* Scenario simulation
* Accounts and saved collections
* Personalized homepage
* Automated editorial recommendations

---

# 29. Major Risks and Mitigations

## 29.1 Inconsistent historical coverage

**Risk:** The user requests a metric unavailable for the selected era.

**Mitigation:** Capability knowledge-base lookup before execution, coverage labels, and supported alternatives.

## 29.2 Misleading cross-era results

**Risk:** Different calendars, points systems, reliability, and competition structures create unfair comparisons.

**Mitigation:** Multiple comparison modes, methodology display, sample sizes, and no default universal score.

## 29.3 LLM hallucination

**Risk:** The LLM introduces unsupported facts or incorrect calculations.

**Mitigation:** Typed output, deterministic calculations, numerical claim validation, and fallback language templates.

## 29.4 Source instability

**Risk:** Upstream endpoints change or temporarily fail.

**Mitigation:** Persistent cache, source adapters, versioned ingestion, retries, and data snapshots.

## 29.5 Expensive telemetry processing

**Risk:** Detailed session loads create high latency and storage usage.

**Mitigation:** Selective data loading, Parquet storage, precomputation, caching, and asynchronous workers.

## 29.6 Incorrect entity matching

**Risk:** Same surnames, reused car numbers, abbreviations, or team renaming cause incorrect results.

**Mitigation:** Permanent internal identifiers, contextual aliases, explicit ambiguity handling, and season-specific entries.

## 29.7 Animation performance

**Risk:** Premium visuals make the homepage slow or inaccessible.

**Mitigation:** Lazy loading, static fallbacks, reduced motion, limited WebGL use, and strict performance budgets.

## 29.8 Licensing and trademark usage

**Risk:** Source terms or F1-related branding restrict commercial usage.

**Mitigation:** Legal review, unofficial-project disclaimer, original visual identity, source attribution, and avoiding copied official broadcast assets. FastF1 and OpenF1 both identify themselves as unofficial projects, and FastF1 explicitly notes that Formula 1-related names and marks belong to Formula One Licensing B.V.

---

# 30. Remaining Product Decisions

These decisions are not required to begin the data-feasibility phase, but must be finalised before public launch:

1. Product name and domain
2. Whether the project will remain non-commercial
3. Exact constructor-lineage rules
4. Initial era-normalization formulas
5. Whether public shared results can appear in a community gallery
6. Whether social exports may include driver photographs or only generated graphics
7. Whether OpenF1 will be included in the MVP
8. How FIA documents will be referenced without republishing restricted material
9. Whether desktop visuals will receive simplified mobile variants
10. Which historic data gaps should be manually backfilled

---

# 31. Final Product Definition

The product should be understood internally as four connected systems:

### Search engine

Understands unusual natural-language Formula 1 questions.

### Statistics engine

Calculates reproducible and versioned results.

### Knowledge system

Knows which data, metrics, eras, entities, and comparisons are valid.

### Visual storytelling engine

Selects the correct presentation for each statistical shape.

The defining user experience is:

> A user types a question they would normally need Python, several datasets, and significant F1 knowledge to answer. The platform understands it, checks whether the data exists, calculates it transparently, and presents it as a custom piece of interactive motorsport storytelling.
