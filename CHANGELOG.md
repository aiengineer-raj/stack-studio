# Changelog

Taken from the change list inside the tool (the engine keeps this list).

## 4.18.0

SOLIDWORKS link: the base. The chimney model now includes "<assembly> - Base.SLDPRT", built from Stack Studio's base design with the rules Veda confirmed on 20 Nov 2026:

- base plate under the shell (its top at the shell bottom, EL 0; the shell keeps the design length, so the overall height is H plus the base plate thickness), with the bolt holes;
- chair gussets from the base plate to the top plate, from the outside of the shell to the plate edge, the inner edge following the shell (a flared bottom course narrows upward); the first gusset is drawn in the Front plane and the rest patterned about the stack axis;
- top plate with the bolt holes; its ID is the design value, or the shell OD + 2 mm (whole mm) where the design value would cut into the shell;
- foundation bolts on the PCD midway between the gussets (as the Stack Studio drawings), top at the design projection above the top plate, full design length (so the embedment below the base plate is the design embedment), and the square anchor plates at their buried ends;
- material, described cut list (base plate, top plate, gussets, bolts, anchor plates) and part properties as for the sections.

Bolt holes in the plates are clearance holes to IS 800:2007 Table 19 (M52: 55 mm). Flange and base holes are now set out from one shared direction (the radial direction of the shell sketch), so the holes of the two rings at every joint line up whatever plane SOLIDWORKS uses.

Standard 30 m design: base 2,071.5 kg in the model (base plate 572.3, top plate 332.0, gussets 193.6, bolts 830.7, anchor plates 143.0) against 2,146.5 kg in the bill of materials; the difference is the plate holes, the gussets cut to the plate edge (231 mm at the bottom against 270 mm average in the base design) and the top plate ID 1927 mm (design 1887 mm, inside the 1924 mm shell OD). These are listed in the result window. No calculation change.

## 4.17.1

SOLIDWORKS link: fixes from the first real run (SOLIDWORKS 2025 SP5 on Veda's computer, whose part template is Z-up).

- Flange rings are checked along the template's own up axis (found from the shell body), with a 0.5 mm allowance because SOLIDWORKS body boxes need not be tight; the exact size is proven by the mass check.
- The material library is written by the link in the same layout as the libraries installed with SOLIDWORKS, used by full path, else copied into a SOLIDWORKS material folder, else that folder list gets Stack Studio's folder added. The material is read back each time.
- Planes are selected by name, the sketch is checked to be open, and SOLIDWORKS stays open and visible for the user after the build.

First real run, Kandla design (30 m, 6 zones, 5 flange joints): 6 section parts and the assembly built and saved; every part's mass in SOLIDWORKS equal to the design to 0.0000 %; assembly 9,158 kg = shell 8,761 + rings 397 (after 19 kg of bolt holes); with the holes, 9,177 kg = the Stack Studio bill of materials. No calculation change.

## 4.17.0

SOLIDWORKS link: the chimney as transport sections. **SolidWorks > Build chimney model in SOLIDWORKS** replaces the shell trial. Following Veda's own chimney models (A26 1011 "CHIMNEY BODY" parts), it builds:

- one weldment part per shell section, split at the flange joints, modelled at its real elevation: the shell (all zones in the section, revolved; plate thickness square to the plate, so cone courses weigh what the plates weigh) and a flange ring at each flanged end with its bolt holes on the PCD (clearance holes IS 800:2007 Table 19, as for the tower joints; holes straddle the centre lines);
- the material on every part: "IS 2062 E250 (Stack Studio)" from a small SOLIDWORKS material library Stack Studio writes, with the design's density (E and Poisson's ratio IS 800 cl 2.2.4.1, strengths IS 2062 Table 2), so SOLIDWORKS gives real weights;
- a described cut list (DESCRIPTION, SIZE, WEIGHT) and part properties (Description, Design, Material, Weight);
- an assembly "<design> - chimney.SLDASM" with all sections fixed in place; the parts are saved next to it as "<assembly> - S1.SLDPRT" (S1 at the bottom).

Every part's mass from SOLIDWORKS is checked against the exact design geometry (to 0.01 %), and the result window lists them with the totals. Shell + rings + bolt holes equal the Stack Studio bill of materials (default design: 9,177.0 kg both ways). Flange ribs are not added: the flange design in Stack Studio does not call for them. No calculation change.

## 4.16.0

SOLIDWORKS link (desktop program, trial). New menu **SolidWorks > Build 3D shell in SOLIDWORKS (trial)**. It takes the shell zones of the analysed design (elevations, inside diameters top and bottom, thickness), opens SOLIDWORKS (or uses the one already open), creates a new part from the default part template, draws the wall profile on the Front plane, revolves it 360 degrees about a vertical axis and saves the part where you choose (default: next to the design, "<design> - shell.SLDPRT"). It then reads the part's volume back from SOLIDWORKS and compares it with the exact steel volume of the zones; the two must agree to 0.01 %. It refuses when the results on screen are out of date, failed or still running, so the model always matches the calculation. Works through the SOLIDWORKS API installed with SOLIDWORKS (no add-in to install). The wall is modelled as in the calculation: outside diameter = inside diameter + 2 x thickness. No calculation change.

## 4.15.0

Background calculation with a progress bar. Run analysis (tower and guyed designs) now runs in a separate worker built from the page's own engine, so the screen stays usable while it runs: scroll, change tabs, read or edit inputs. A panel at the bottom right shows the run number, the stage (tower model and frequency, tower analysis, seismic, base and anchor bolts, tower plates and raft, flanges, fatigue), a bar and the elapsed time, with Cancel (or Esc). Editing during a run keeps the results marked out of date when the run ends; Word, print, STAAD and GA wait until it has finished. If a worker cannot be started the analysis runs on the screen thread as before. The engine only gained a progress report (stage names); no calculation changed: the background result is identical, value by value, to the same calculation on the screen thread, and so is the STAAD file. Regression, STAAD comparisons and the 44 verification checks unchanged.

## 4.14.0

Guided steps. The tabs on the left are numbered steps, in the order an engineer works (like the page control in STAAD). Each has a status dot: hollow not done yet, green done with no problems, amber warnings, red errors. A Back / Next bar at the top of each input step says what the step is for. Next marks the step done; arriving at Results runs the analysis if it is out of date. Opened designs count as complete. "Guided steps: on/off" in the status bar switches it off.

Step-by-step checks. Validation shows the checks of the steps that are done; the others wait, with a count and the steps they belong to ("Show all now" shows them). Every error and warning links to the step that fixes it and names the automatic sizing tool there (shell thickness, base chair and anchor bolts, flange joints, tower members, guys).

Tower follows the stack height. Changing the height of a structure supported stack refits the tower: it is extended with panels at its usual panel height and ties at its usual tie spacing up to a top platform 1.5 m below the stack top (before, it was only ever shortened), and the note says what was added. Member sizes are not changed. Tapered towers are not extended (a note says so). A guyed stack refits its guy levels if any ends up above the new top.

Speed: the raft sizing skips the bending grid for trial sizes that already fail on punching shear or anchor-bolt bond (neither uses the grid); such trials cannot be chosen and the raft that is returned is evaluated in full. A new 50 m tower design: one analysis 112 s -> 11 s on the test machine; 100 m: 104 s -> 24 s.

No calculation change: complete results identical to 4.13.0 on all saved jobs and a new 50 m design; regression, STAAD comparisons and the 44 verification checks unchanged.

## 4.13.0

Run analysis, as in STAAD. On structure supported and guyed designs an edit no longer runs the full tower analysis straight away: the change is kept, and the results, tables and 3D are greyed and marked out of date (yellow bar and "RESULTS OUT OF DATE" in the status bar) until the analysis is run with the Run analysis button, F5, or Analyze > Run analysis in the desktop program. While out of date the Word report, print, STAAD file and GA drawing are blocked, so no output can disagree with the inputs. Switching a design to structure supported is now instant (was 7 to 19 s on the test machine); the analysis then takes a few seconds when run. "Calculate after every change" on the yellow bar restores the old behaviour. Self-supported designs still update live. No calculation change.

## 4.12.1

Fix: a structure supported stack with a pinned (or envelope) stack base could stop calculating with "Tower model is unstable" after the height or the diameter was changed, for example a new design changed to 50 m x 1000 mm. With a pinned base nothing held the stack against twisting about its own axis (the tie struts are radial and pinned at the stack), so the stiffness matrix was singular and whether the solver noticed depended on round-off. The twist carries no load; it is now held at the stack base in the analysis only. The support stays PINNED in the report and the STAAD file. Check against 4.12.0 on all saved jobs: self-supported and fixed-base jobs identical; pinned and envelope tower jobs differ only in the 6th significant figure or in values that are effectively zero (one fewer free degree of freedom). Regression, STAAD comparisons and the 44 verification checks unchanged.

Screen: when the values cannot be calculated, a red notice now says so and that the results shown are for the previous values, offers to go back to the last values that worked, and blocks the Word and printed report until fixed. Before, the screen silently kept the previous results while the input showed the new value. Undo after a failed change now returns to the value just before it.

## 4.12.0

Desktop program: a start screen when the program opens, like STAAD. New design by type (self-supported, structure supported, guyed), Open design, and Recent designs with folder, date and engine version. The New design window takes the design name, job number, client, site, document number, prepared and checked by, the type, and whether to start from standard values or a copy of a saved design. The user chooses the folder to save in with Browse; the design is saved there straight away. File > Close design returns to the start screen; File > New design opens the New design window. Word report, DXF and STAAD files default to the design's own folder. Prepared by / Checked by are remembered for the next new design. No calculation change.

## 4.11.1

Speed: structure supported jobs recalculate faster after every change, including switching the support type (Chakan about 2.2 times, Ankleshwar about 1.4 times). The raft sizing skips the bending-grid calculation for trial sizes that already fail on soil pressure, overturning or sliding, since those can never be chosen; on Chakan that was 207 of 239 trials per run. The base-parts weight iteration reuses its first run instead of repeating it. Every result is identical to 4.11.0: the complete result of all 24 saved jobs and test cases was compared value by value (only the elapsed-time field differs). Desktop program rebuilt as 4.11.1.

## Desktop program 4.11.0 (first build)

Stack Studio as an installed Windows program (`desktop/`), same engine 4.11.0. Works offline, no sign-in, File menu with New / Open / Save / Save as / recent files, `.stack` design files that open on double-click, a prompt before losing unsaved changes, Windows Save dialogs for the Word report, DXF and STAAD files. Web page: a small connector (`window.StackStudioHost`) for the desktop program, and the Open button also accepts `.stack` files. No change to any result (regression, STAAD comparison and the 44 verification checks unchanged).

## 4.11.0

Structure supported stacks: tap any tower member in the 3D model to identify it. The member turns yellow and a card shows its number, type, section, position (leg or face), level, joints, length, slenderness, largest tension and compression, governing case and stress ratio. The numbers are the same as report Appendix A.

## 4.10.0

Word report: a new button beside Print report downloads the report as an editable Word file (.docx) with the same sections, tables, figures, landscape pages for wide tables, page header and page numbers. The numbers are read from the report; nothing is recalculated.

## 4.9.1

The Fabrication tab is removed from all support types (self-supported, tied, structure supported, three-leg, guyed). The analysis, results and printed report are unchanged.

## 4.9.0

Printed report, tower jobs: Appendix A lists every tower member. Elevation of each face with the member numbers marked; a summary by group, level band and section with the worst ratio; a schedule of all members (number, group, section, joints, levels, length, slenderness, largest tension and compression, governing combination, ratio, status); and a joint list with coordinates.

## 4.8.0

Printed report: (1) general arrangement figures drawn from the model: elevation with levels and ties (or guys, or shell zones), plan with leg numbers and wind directions, stack base plan; (2) an assumptions and exclusions page; (3) worked checks for the governing items, with the numbers put into the formula: design wind pressure at the top, the governing shell segment, and the governing tower member or guy rope; (4) tables of 10 to 15 columns print whole on a landscape page, wider ones in landscape bands.

## 4.7.2

Printed report: the design summary page no longer lists the failing checks and review items from the validation findings; it shows the verdict, key figures and the check roll-up.

## 4.7.1

Printed report: the validation findings table is no longer printed (it stays on screen under Results), and the tab icons that printed after it are gone; only the report itself prints.

## 4.7.0

Printed report: front section and page furniture. Cover page with client, document number, revision, date, design codes, engine version, status stamp, revision table and a prepared / checked / approved signature block. Design summary page straight after the cover: verdict, key figures, every failing check with its clause, items to review, check roll-up. Contents page. Every page after the cover carries the company and project in the header, document number and revision, and 'Page n of N'. The app menu bar no longer prints, the PDF takes the document number and project as its title, calculation sheets are numbered 11.1 onward, and the notes about the source workbook are removed. New project fields: client, document number, revision, revision description, order number, prepared, checked, approved.

## 4.6.0

Supporting tower: six open audit items closed. (1) Deck deflection under imposed load against IS 800:2007 Table 6 (span/300, editable): drop of the deck joints below the leg joints plus beam sag. (2) Lateral restraint of the deck beams made explicit (IS 800 cl 8.2.1): grating fixed to every beam, or closed sections; unrestrained open sections fail. (3) Tower top sway judged against height/200 (IS 6533-2 cl 7.4 applied to the tower, an assumption; editable). (4) Minimum thickness of tower steel, IS 6533-2 cl 7.3.3: hot rolled 8 mm exposed / 6 mm not, sealed hollow 4 mm / 3 mm; the tower optimiser no longer offers thinner sections. (5) Channels ISMC 75 to 400 added from IS 808:1989 Table 4.1 (ISMC100 left out, row not legible), so channel struts can be resized. (6) Handrail post under the horizontal load of IS 875 (Part 2):1987 cl 5.1 Table 3. Also flagged: platform imposed load below the 300 kg/m2 of IS 6533-2 cl 6.2.

## 4.5.0

Tower in 3D. Load path view: every tower member coloured by its axial force in the chosen load case (red compression, blue tension), thicker the more it carries, with leg forces at the base and the largest members listed. Build tower view: click a member to change its section or remove it, click two joints to add a bracing member or a beam; every edit is a full re-solve and an edit the frame cannot carry is refused; undo and clear. The edits are stored with the design and flow into the checks, weights, GA drawing and STAAD file. Audit fix: the net area of angle members now deducts the hole of the joint's own bolt (IS 800 Table 19) instead of a fixed M16 hole.

## 4.4.0

Tower optimiser upgraded. Each member group now keeps its present shape (IS 1239 tube, SHS to IS 4923, single angle, double angle) and is sized within that shape; sizing everything as tubes remains an option. Bracing zones by height and the tie struts are now sized as their own groups. The prediction uses the same strength and buckling basis as the solve, and a group still failing after a solve is stepped up one size so the loop cannot stall. The result lists every group with its present and suggested section and names any check that newly fails. Channels are not resized: the section list holds one channel size.

## 4.3.0

Guy system optimiser for guyed stacks. Tries the present layout and one, two and three sets (top set 3 m below the outlet, IS 6533-2 cl 10.11.1; anchors at the present slope), each at the present erection tension percentage and at 30 % (cl 11.6 ceiling), and finds by bisection the smallest stocked rope (8 to 40 mm) that passes the rope checks and the deflection limit without making any other passing check fail. Every trial is a full solve. Suggests the lightest total rope (fewer anchors within 5 %); never applies on its own.

## 4.2.0

Base chair and anchor bolt optimisers now work for tower-supported and guyed stacks. The base forces come from one full solve of the stack with its tower or guys and do not depend on the chair plates or bolts, so each trial re-runs the base design only; the suggestion is confirmed by a second full solve with the base parts weight updated. A pinned stack base is flagged, since it leaves the base with no moment. Guyed stack: the vertical pull of the guys is now added to the compression on the base chair and concrete (not counted against uplift). Self-supported optimisers unchanged.

## 4.1.0

Shell thickness optimiser now works for tower-supported and guyed stacks. Every trial is a full solve of the stack with its tower or guys. Zones failing shell stability are thickened; a zone is thinned (lowest plate first, then bisection) only while every stability ratio stays within the target, no passing check starts to fail, no failing check (tower members, guy ropes, deflection, fatigue, tie collars) gets worse by more than 1 %, and strakes do not newly become necessary. Plate is not added to cure a deflection governed by the tower or the guys. Self-supported optimiser unchanged.

## 4.0.0

New support type: guyed stack. Stack and sets of wire-rope guys analysed together as a non-linear model: each rope carries tension only and follows the elastic stretch plus the take-up of sag (parabolic cable, the form behind the Ernst modulus of EN 1993-1-11 cl 5.4.2; within 0.4 % of the exact elastic catenary), with second-order (P-delta) effects in the stack. Wind along each guy and midway between guys, 3 s gust and gust factor, guys cold and with the shell at design temperature (IS 6533 (Part 2):1989 cl 7.13.1); wind on the ropes from IS 875 (Part 3):2015 Table 30. Checks to IS 6533 (Part 2):1989: factor of safety 3 on the rope (cl 7.13), erection tension 15 to 30 % of the largest wind tension (cl 11.6), not less than three guys to a set and not steeper than 60 degrees (cl 10.11.1). Rope area, breaking force and modulus from EN 1993-1-11:2006 Annex C, Table 3.1 and Table 6.3. Frequencies and response spectrum on the model linearised at the erection tension. The shell checks take the model's moments and shears plus the vertical pull of the guys. Anchor and fitting loads listed for the client. Not covered: guy band and lugs, anchor blocks, fatigue of a guyed stack. Also: the cantilever P-delta finding is no longer shown for tied or guyed stacks.

## 3.9.0

Structurally supported: three-leg (equilateral triangular) tower as an alternative to the square tower. Legs 1 and 2 on the front face, leg 3 at the back, stack at the centroid; same tie frame, struts, decks, taper and bracing patterns. Wind on the tower from IS 875 (Part 3):2015 Table 33 (flat-sided members, triangular column) or Table 35 (all circular members), the same load for every wind direction (cl 7.4.3.5 (c), (e)), shared by the three legs; 8 directions (square onto each face, onto each leg, along the front face). Ladder: one outside ladder on a face, or on the stack. Foundation loads, STAAD file, tower GA, bill of materials and 3D model follow the three legs; the reference raft is a square centred on the stack. Square towers are unchanged.

## 3.8.0

Structurally supported: tapered square tower (base width narrowing in a straight line to a top width at a chosen elevation, centred on the stack) and bracing pattern by height zone (inverted V, X, V, single alternating diagonal). Deck loads, wind solidity, access checks, layout review, STAAD export, GA drawing and the 3D view follow the width at each level. On a tapered tower the ladders go inside (a vertical ladder cannot run outside an inclined face). A straight tower with one pattern gives the same results as before.

## 3.7.0

Structurally supported: tower general arrangement as an editable DXF from the Fabrication tab: elevations on two faces (levels, panel heights, leg and bracing sizes, stack and collars), plans at the tower top, a deck, a tie level and the base (base plates, anchor bolts), member schedule, connection schedule, tie guides, anchor bolts and foundation loads, design data, notes and title block. A drafting aid: ladders, railing and grating are not drawn.

## 3.6.0

Structurally supported: layout review of the tower arrangement: bracing angle, panel regularity, stack-to-tie-frame gap (hot, with insulation), collar ring against that gap, tie frame inside the tower, stack spans and the cantilever above the top tie, top tie position, leg sections by height, and the basic wind speed against the IS 875-3 zone values. Each row is marked as a code clause, a geometric clash or practice; practice rows only advise. Tower inputs a saved design does not carry now show the engine defaults instead of 0.

## 3.5.0

Structurally supported: STAAD.Pro export. The Tower tab writes a .std file of the frame exactly as analysed: joints, members, sections, materials, supports, truss members and strut releases, every primary load case as explicit member and joint loads, and the working and factored combinations as REPEAT LOAD cases, with a P-delta or linear analysis command and an IS 800:2007 code check block. Seismic (response spectrum) is not written. Verified by reading the file back and solving it: support reactions equal the tool's within 0.05 kg. Tower inputs are now in seven sub-tabs.

## 3.4.0

Structurally supported: tie guides sized for the stack's thermal growth (IS 800 cl 2.2.4.1(e), alpha 12 x 10^-6 /degC from the stack base): slot length, guide plates, pin shear and bearing (cl 10.3.3, 10.3.4), plate welds (cl 10.5.7.1.1), radial play; friction drag shown. New 'Foundation loads (for the client)' sheet on the Base / Footing tabs: loads on the foundation per support (legs and stack base, or the stack base for a self-supported stack), working and factored, envelope and every combination, with the anchor bolts and base plates to cast in.

## 3.3.0

Structurally supported: connection detailing of every bolted tower joint (one row per joint type and section): hole size (IS 800 Table 19), pitch (cl 10.2.2, 10.2.3.2), end and edge distances (cl 10.2.4.2, 10.2.4.3), angle gauge (toe edge and nut clearance), block shear of angle ends (cl 6.4.1), knife plates for tube members with their welds and the slotted-end net section (cl 6.3.1, 10.5), minimum gusset size and the gusset-to-leg weld (Table 21, cl 10.5.4.1, 10.5.7.1.1). Counts in the tower design status.

## 3.2.0

New fatigue check under vortex shedding (IS 800:2007 cl 13.6(a)(3), Section 13). Every mode the wind can lock into below 1.25 vm gets its amplitude and cycle count from EN 1991-1-4 Annex E method 1 (IS 875-3 cl 9.2.1 Note 1 refers vortex response to special publications), written for the actual mode shape and the generalised mass of the stack or of the stack + tower frame. Stress ranges come from the inertia load of each mode; shell butt welds, platform brackets, tie collars, flange welds and bolts, the base chair and anchor bolts, and (structurally supported) every tower member, joint bolt, leg anchor and splice bolt are checked against IS 800 Table 26 categories with a Miner sum. Counts in the overall status. New inputs on the Wind tab; new Fatigue sheet.

## 2.3.0

Load combinations now follow IS 6533-2 cl 6.5 (a) to (d), each tagged with its clause: DL + WL and DL + EQ without imposed load added (C10, C11, C12); C5 removed (a wind stress increase that cl 7.10 does not allow); C6 0.9 DL + 1.5 WL kept but off, as it has no IS 6533 basis. Foundation is designed for every foundation combination, the way STAAD support reactions feed a foundation design: anchor bolts, chair, concrete and RC pad are checked per combination and the governing one reported, with new per-combination tables. Combinations without imposed load use the minimum (corroded) dead weight. Overturning and sliding now use IS 456 cl 20.1 / 20.2 (only dead load restoring, FOS 1.4/0.9 = 1.56) instead of an un-cited 1.5 that counted the imposed load as restoring. Old design files are upgraded on opening, with a note.

## 2.2.2

Topography factor k3 is now an input (IS 875-3 cl 6.3.3, 1.0 to 1.36 from Annex C) and is applied to both the 3-second gust and hourly-mean speeds; it was fixed at 1.0. New error when the conical zone lengths do not add up to the flare height (the analysis and the fabrication zones described different shells). Flange thickness optimiser no longer throws. Deflection between 90 % and 100 % of the limit is now reported as near the limit, not as exceeding it.

## 2.2.1

Auto-sized anchor bolt embedment is now the larger of bond length (IS 456:2000 cl 26.2.1) and concrete cone breakout depth (ACI 318 Ch 17, used because IS has no cone provision). Embedment and cone checks now count in the base and overall status. Previously only bond sized the embedment and the cone result was information-only, so a design could show PASS while failing its own cone check (Kandla 11 m x 400: 261 mm auto against 322 mm needed).

## 2.2.0

Foundation anchor bolt embedment and total bolt length now checked, not assumed. A rebar-style straight-bond formula was tried first and rejected  it returned ~39 diameter (2 m for a 52 mm bolt), the wrong physical model for a smooth shank; replaced with the 20dia + nut/washer EPC convention, clearly labelled as such. Total bolt length (embedment + chair run + nut/washer projection) replaces a flat, unchecked 300 mm that had been silently feeding bolt weight and the bolt schedule.

## 2.1.0

Kt (Annex C temperature factor) now shipped correctly derived from IS 6533-2 Table 4 at the shell design temperature  a fix from an earlier session had been made in the working copy but never reached the shipped build. Peak stability utilisation on the reference design moves from 63.2% to 71.6% (still PASS) as a result. Added per-section stability diagnosis: for any failing or near-failing section, reports which stress dominates (bending vs direct), which slenderness factor is limiting (He/D or D/t), and the thickness that would clear the check  verified by applying the suggestion to a full re-solve, not just trusted from the formula.

## 2.0.1

Design files record the engine version and migrate pre-v2 course lengths, so an older file reopens with its geometry unchanged instead of being silently re-divided.

## 2.0.0

Zone division is now by COURSE COUNT per run, not by a target length. Lengths default to an equal division and are individually editable. The target-length input and the fill/even strategy are gone; the reference design carries its courses explicitly.

## 1.8.0

Across-wind cliff comparison: optimises both configurations and refuses to recommend suppressing strakes when the check calls for them. Unsafe strake override upgraded from advice to error.

## 1.7.0

Shell section properties selectable: exact annulus (default) or thin-shell A = Dt, Z = (/4)Dt. Under 0.3 % apart on stress.

## 1.6.0

Modal eigenanalysis added (3 modes, verified to 0.02% against the closed-form cantilever). IS 1893:1984 seismic edition selectable  reproduces the Dynastac coefficient to 0.077. Shape-factor presets.

## 1.5.0

Allowable deflection corrected from a hardcoded 15 cm to H/200 (cl.7.4). Found by comparison against a 15 m Dynastac reference, where the limit is 7.50 cm.

## 1.4.0

Base-parts weight resolvable as a fixed point rather than a typed assumption.

## 1.3.0

Base chair: Eq 10.59 skirt check, gusset column check, cl.10.2 sloping-edge and plate-edge geometry. B&Y imperial constants converted explicitly.

## 1.2.0

Flange bolt tensile stress checked (previously the plate only). Table 10.3 reading made an explicit setting.

## 1.1.0

cl.7.3.1 minimum corrected to nominal-inclusive; OD limb as closed form t  ID/498. Annex C factor A curve replaces the 0.5 step; He measured from the top; factor B clamped at zero.

## 1.0.0

Ported from chimney_design_tool.xlsx; 37 quantities reconciled.
