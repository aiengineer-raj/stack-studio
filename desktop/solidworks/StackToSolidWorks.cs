// Stack Studio -> SOLIDWORKS link: the chimney shell as transport sections with their flanges.
// Compiled on the user's computer by Windows PowerShell (Add-Type, C# 5) against the SOLIDWORKS interop
// assemblies installed with SOLIDWORKS (api\redist). Every call below was checked against the SOLIDWORKS 2025
// API reference installed on Veda's computer (sldworksapi.chm) and compiled against its interop assemblies.
//
// How the model is built (follows Veda's own chimney models, e.g. A26 1011 "CHIMNEY BODY" parts):
//   one weldment part per shell section (between flange joints), modelled at its real elevation:
//     Revolve "Shell"      - the wall profile of the zones in the section, revolved about the stack axis
//     Extrude "Flange ..." - a flange ring with its bolt holes at each flanged end of the section (separate body)
//   material set on the part, cut list updated and described, then one assembly holding all sections.
//
// Input (text, one item per line, invariant culture):
//   name=<design name>
//   materialdb=<full path of the .sldmat written by Stack Studio>    material=<material name in it>
//   density=<kg/m3>
//   zone=<EL bottom m>;<EL top m>;<ID bottom mm>;<ID top mm>;<thickness mm>
//   flange=<EL m>;<OD mm>;<ID mm>;<thickness mm>;<PCD mm>;<bolt count>;<hole dia mm>;<bolt size mm>
//   asm=<full path of the assembly to save>          (parts are saved next to it)
// Output: lines "PART|<file>|<mass kg>|<volume m3>", "ASM|<file>|<mass kg>", last line "OK|<revision>",
//         or an exception message.
using System;
using System.IO;
using System.Text;
using System.Globalization;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using SolidWorks.Interop.sldworks;
using SolidWorks.Interop.swconst;

public static class StackToSolidWorks
{
    public class Zone { public double ElBottom, ElTop, IdBottom, IdTop, T; }
    public class Flange { public double El, Od, Id, T, Pcd, Hole, Bolt; public int N; }
    public class Section { public int No; public double ElBottom, ElTop; public Flange Bottom, Top; public List<Zone> Zones = new List<Zone>(); }
    public class BaseChair
    {
        public double PlateOd, PlateId, PlateT, TopOd, TopId, TopT, GussetH, GussetT, BoltD, Pcd, BoltL, BoltProj, AnchorSide, AnchorT, Hole;
        public int GussetN, BoltN;
    }
    public class Platform { public int No; public double El, Id, Od, Sweep, At; }   // At: centre of a part platform, deg on the plan (0 = ladder side)
    public class Ladder { public double Bottom, Top, CageTop = double.NaN; }
    // Helical strakes: Rails (3), Width (projection), T (thickness), Pitch in mm; From = EL where the winding starts (m);
    // A0 = angle of rail 1 at From (deg from the ladder line, clockwise seen from above); pieces between flange joints.
    // Spiral staircase (Veda A27 1008): bottom EL (m), steps, rise (mm), first-step angle and angle per step (deg from the ladder line, clockwise from above)
    public class Stair { public double Bottom, Rise, A0, DA; public int N; }
    // Accessory part made of simple pieces (see compose.js accessoryParts): Kind slab / rad / vcyl / rev; angles in deg from
    // the ladder line, lengths in m. Slab: Poly (r, z) in the plane through the axis at Th, from V0 to V1 across it.
    public class AccPiece { public string Kind, Name, Desc; public double Th, V0, V1, Z, R0, Len, Od, Id, U, Z0, Z1, V; public List<double[]> Poly = new List<double[]>(); }
    public class AccPart { public string Name, Desc; public double Z0, Z1; public List<AccPiece> Pieces = new List<AccPiece>(); }
    public class Strakes { public int Rails; public double Width, T, Pitch, From, A0; public List<double[]> Pieces = new List<double[]>(); }   // piece: z0, z1 (m), od0, od1 (mm)
    public class Data
    {
        public Ladder Ladder;
        public Strakes Strakes;
        public Stair Stair;
        public List<AccPart> Accessories = new List<AccPart>();
        public BaseChair Base;
        public List<Platform> Platforms = new List<Platform>();
        public string Name = "Stack", MaterialDb = "", Material = "", Asm = "";
        public double Density = 7850;
        public List<Zone> Zones = new List<Zone>();
        public List<Flange> Flanges = new List<Flange>();
        public VedaGA.Settings Ga;   // GA drawing wanted (data lines ga=, gaprop=, tbdir=, tbspec=, tblogo=)
        public VedaMfg.Settings Mfg; // manufacturing drawing wanted (mfg=, mfgtpl=, mfgprop=; uses tbdir/tbspec/tblogo too)
    }

    static readonly CultureInfo IC = CultureInfo.InvariantCulture;
    static double Num(string s) { return double.Parse(s.Trim(), NumberStyles.Float, IC); }
    static string F(double v, int d) { return v.ToString("F" + d, IC); }
    static string Mm(double v) { return Math.Abs(v - Math.Round(v)) < 1e-6 ? F(v, 0) : F(v, 1); }

    public static Data Read(string file)
    {
        var d = new Data();
        foreach (string raw in File.ReadAllLines(file))
        {
            string line = raw.Trim();
            int eq = line.IndexOf('=');
            if (eq < 0) continue;
            string key = line.Substring(0, eq), val = line.Substring(eq + 1);
            string[] f = val.Split(';');
            if (key == "name") d.Name = val;
            else if (key == "materialdb") d.MaterialDb = val;
            else if (key == "material") d.Material = val;
            else if (key == "density") d.Density = Num(val);
            else if (key == "asm") d.Asm = val;
            else if (key == "mfg" || key == "mfgtpl" || key == "mfgprop")
            {
                if (d.Mfg == null) d.Mfg = new VedaMfg.Settings();
                if (key == "mfg") d.Mfg.File = val;
                else if (key == "mfgtpl") d.Mfg.Template = val;
                else { int sc = val.IndexOf(';'); if (sc > 0) d.Mfg.Props.Add(new[] { val.Substring(0, sc), val.Substring(sc + 1) }); }
            }
            else if (key == "ga" || key == "tbdir" || key == "tbspec" || key == "tblogo" || key == "gaprop")
            {
                if (d.Ga == null) d.Ga = new VedaGA.Settings();
                if (key == "ga") d.Ga.Template = val;
                else if (key == "tbdir") d.Ga.TbDir = val;
                else if (key == "tbspec") d.Ga.TbSpec = val;
                else if (key == "tblogo") d.Ga.TbLogo = val;
                else { int sc = val.IndexOf(';'); if (sc > 0) d.Ga.Props.Add(new[] { val.Substring(0, sc), val.Substring(sc + 1) }); }
            }
            else if (key.StartsWith("acc"))
            {
                Func<string, List<double[]>> poly = delegate (string t)
                {
                    var l = new List<double[]>();
                    foreach (string pr in t.Split('|')) { string[] c = pr.Split(','); if (c.Length == 2) l.Add(new[] { Num(c[0]), Num(c[1]) }); }
                    return l;
                };
                if (key == "accpart")
                {
                    if (f.Length != 4) throw new Exception("Bad accessory line: " + line);
                    d.Accessories.Add(new AccPart { Name = f[0], Desc = f[1], Z0 = Num(f[2]), Z1 = Num(f[3]) });
                    continue;
                }
                AccPart ap = null;
                foreach (AccPart a in d.Accessories) if (a.Name == f[0]) ap = a;
                if (ap == null || f.Length < 4) throw new Exception("Accessory piece before its part: " + line);
                var q = new AccPiece { Name = f[1], Desc = f[2] };
                if (key == "accslab" && f.Length == 7) { q.Kind = "slab"; q.Th = Num(f[3]); q.V0 = Num(f[4]); q.V1 = Num(f[5]); q.Poly = poly(f[6]); }
                else if ((key == "accrad" || key == "acccut") && (f.Length == 9 || f.Length == 10))
                {   // radial tube / rod (id 0 solid, id < 0: hexagon -id across flats) or a radial hole cut; optional sideways offset
                    q.Kind = key == "acccut" ? "radcut" : "rad"; q.Th = Num(f[3]); q.Z = Num(f[4]); q.R0 = Num(f[5]); q.Len = Num(f[6]); q.Od = Num(f[7]); q.Id = Num(f[8]);
                    q.V = f.Length == 10 ? Num(f[9]) : 0;
                }
                else if (key == "accvcyl" && f.Length == 9) { q.Kind = "vcyl"; q.Th = Num(f[3]); q.U = Num(f[4]); q.Z0 = Num(f[5]); q.Z1 = Num(f[6]); q.Od = Num(f[7]); q.Id = Num(f[8]); }
                else if (key == "accrev" && f.Length == 4) { q.Kind = "rev"; q.Poly = poly(f[3]); }
                else throw new Exception("Bad accessory line: " + line);
                ap.Pieces.Add(q);
            }
            else if (key == "stair")
            {
                if (f.Length != 5) throw new Exception("Bad stair line: " + line);
                d.Stair = new Stair { Bottom = Num(f[0]), N = (int)Num(f[1]), Rise = Num(f[2]), A0 = Num(f[3]), DA = Num(f[4]) };
                if (!(d.Stair.N >= 1 && d.Stair.Rise > 0)) throw new Exception("Staircase with impossible size: " + line);
            }
            else if (key == "strakes")
            {
                if (f.Length != 6) throw new Exception("Bad strakes line: " + line);
                d.Strakes = new Strakes { Rails = (int)Num(f[0]), Width = Num(f[1]), T = Num(f[2]), Pitch = Num(f[3]), From = Num(f[4]), A0 = Num(f[5]) };
                if (!(d.Strakes.Rails >= 1 && d.Strakes.Width > 0 && d.Strakes.T > 0 && d.Strakes.Pitch > 0)) throw new Exception("Strakes with impossible size: " + line);
            }
            else if (key == "strake")
            {
                if (f.Length != 4 || d.Strakes == null) throw new Exception("Bad strake line (needs a strakes= line first): " + line);
                var q = new[] { Num(f[0]), Num(f[1]), Num(f[2]), Num(f[3]) };
                if (!(q[1] > q[0] && q[2] > 0 && q[3] > 0)) throw new Exception("Strake piece with impossible size: " + line);
                d.Strakes.Pieces.Add(q);
            }
            else if (key == "ladder")
            {
                if (f.Length != 2) throw new Exception("Bad ladder line: " + line);
                d.Ladder = new Ladder { Bottom = Math.Min(Num(f[0]), Num(f[1])), Top = Math.Max(Num(f[0]), Num(f[1])) };
                if (!(d.Ladder.Top - d.Ladder.Bottom > 0.5)) d.Ladder = null;
            }
            else if (key == "platform")
            {
                if (f.Length != 4 && f.Length != 5) throw new Exception("Bad platform line: " + line);
                var pl = new Platform { No = d.Platforms.Count + 1, El = Num(f[0]), Id = Num(f[1]), Od = Num(f[2]), Sweep = Num(f[3]), At = f.Length > 4 ? Num(f[4]) : 0 };
                if (!(pl.Od > pl.Id) || !(pl.Sweep > 0)) throw new Exception("Platform with impossible size: " + line);
                d.Platforms.Add(pl);
            }
            else if (key == "base")
            {
                if (f.Length != 17) throw new Exception("Bad base line: " + line);
                d.Base = new BaseChair
                {
                    PlateOd = Num(f[0]), PlateId = Num(f[1]), PlateT = Num(f[2]), TopOd = Num(f[3]), TopId = Num(f[4]), TopT = Num(f[5]),
                    GussetH = Num(f[6]), GussetT = Num(f[7]), GussetN = (int)Num(f[8]), BoltD = Num(f[9]), BoltN = (int)Num(f[10]),
                    Pcd = Num(f[11]), BoltL = Num(f[12]), BoltProj = Num(f[13]), AnchorSide = Num(f[14]), AnchorT = Num(f[15]), Hole = Num(f[16])
                };
                if (!(d.Base.PlateOd > d.Base.PlateId) || !(d.Base.GussetH > 0) || d.Base.GussetN < 1 || d.Base.BoltN < 1 || !(d.Base.BoltL > 0))
                    throw new Exception("Base with impossible size: " + line);
            }
            else if (key == "zone")
            {
                if (f.Length != 5) throw new Exception("Bad zone line: " + line);
                var z = new Zone { ElBottom = Num(f[0]), ElTop = Num(f[1]), IdBottom = Num(f[2]), IdTop = Num(f[3]), T = Num(f[4]) };
                if (!(z.ElTop > z.ElBottom) || !(z.IdBottom > 0) || !(z.IdTop > 0) || !(z.T > 0)) throw new Exception("Zone with impossible size: " + line);
                d.Zones.Add(z);
            }
            else if (key == "flange")
            {
                if (f.Length != 8) throw new Exception("Bad flange line: " + line);
                var fl = new Flange { El = Num(f[0]), Od = Num(f[1]), Id = Num(f[2]), T = Num(f[3]), Pcd = Num(f[4]), N = (int)Num(f[5]), Hole = Num(f[6]), Bolt = Num(f[7]) };
                if (!(fl.Od > fl.Id) || !(fl.T > 0) || fl.N < 1) throw new Exception("Flange with impossible size: " + line);
                if (fl.Pcd / 2 - fl.Hole / 2 <= fl.Id / 2 || fl.Pcd / 2 + fl.Hole / 2 >= fl.Od / 2)
                    throw new Exception("Flange at EL " + F(fl.El, 3) + ": the bolt holes do not fit between the ring's inside and outside diameters.");
                d.Flanges.Add(fl);
            }
        }
        if (d.Zones.Count == 0) throw new Exception("No shell zones in the data file.");
        if (d.Asm == "") throw new Exception("No assembly file name in the data file.");
        d.Zones.Sort(delegate (Zone a, Zone b) { return a.ElBottom.CompareTo(b.ElBottom); });
        for (int i = 1; i < d.Zones.Count; i++)
            if (Math.Abs(d.Zones[i].ElBottom - d.Zones[i - 1].ElTop) > 1e-6) throw new Exception("Zones are not continuous at EL " + d.Zones[i - 1].ElTop);
        d.Flanges.Sort(delegate (Flange a, Flange b) { return a.El.CompareTo(b.El); });
        return d;
    }

    // Shell sections: split at every flange joint. Zones are clipped at the joints (ID interpolated linearly).
    public static List<Section> Sections(Data d)
    {
        double bottom = d.Zones[0].ElBottom, top = d.Zones[d.Zones.Count - 1].ElTop;
        var cuts = new List<double> { bottom };
        var byEl = new Dictionary<double, Flange>();
        foreach (Flange fl in d.Flanges)
        {
            if (fl.El <= bottom + 1e-6 || fl.El >= top - 1e-6) throw new Exception("Flange at EL " + F(fl.El, 3) + " is not inside the stack.");
            cuts.Add(fl.El); byEl[fl.El] = fl;
        }
        cuts.Add(top);
        var list = new List<Section>();
        for (int i = 0; i + 1 < cuts.Count; i++)
        {
            var s = new Section { No = i + 1, ElBottom = cuts[i], ElTop = cuts[i + 1] };
            if (byEl.ContainsKey(s.ElBottom)) s.Bottom = byEl[s.ElBottom];
            if (byEl.ContainsKey(s.ElTop)) s.Top = byEl[s.ElTop];
            foreach (Zone z in d.Zones)
            {
                double lo = Math.Max(z.ElBottom, s.ElBottom), hi = Math.Min(z.ElTop, s.ElTop);
                if (hi - lo < 1e-9) continue;
                Func<double, double> id = delegate (double el) { return z.IdBottom + (z.IdTop - z.IdBottom) * (el - z.ElBottom) / (z.ElTop - z.ElBottom); };
                s.Zones.Add(new Zone { ElBottom = lo, ElTop = hi, IdBottom = id(lo), IdTop = id(hi), T = z.T });
            }
            list.Add(s);
        }
        return list;
    }

    // Wall profile in the sketch plane: x = radius, y = elevation, metres. The inside face follows the inside
    // diameters; the plate thickness is measured square to the plate (a cone course of thickness t is t thick
    // across the plate, so t / cos(alpha) horizontally). Outer face up, inner face down, as one closed polygon.
    public static List<double[]> Profile(List<Zone> zones)
    {
        var outer = new List<double[]>();
        var inner = new List<double[]>();
        foreach (Zone z in zones)
        {
            double yb = z.ElBottom, yt = z.ElTop;
            double rib = z.IdBottom / 2000.0, rit = z.IdTop / 2000.0;
            double tn = z.T / 1000.0 * Math.Sqrt(1 + Math.Pow((rib - rit) / (yt - yb), 2));
            Add(outer, rib + tn, yb); Add(outer, rit + tn, yt);
            Add(inner, rib, yb); Add(inner, rit, yt);
        }
        var poly = new List<double[]>(outer);
        for (int i = inner.Count - 1; i >= 0; i--) Add(poly, inner[i][0], inner[i][1]);
        if (Same(poly[0], poly[poly.Count - 1])) poly.RemoveAt(poly.Count - 1);
        for (int i = poly.Count - 1; i >= 0 && poly.Count > 3; i--)
        {
            double[] a = poly[(i - 1 + poly.Count) % poly.Count], b = poly[i], c = poly[(i + 1) % poly.Count];
            double cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
            if (Math.Abs(cross) < 1e-12) poly.RemoveAt(i);
        }
        return poly;
    }
    static bool Same(double[] a, double[] b) { return Math.Abs(a[0] - b[0]) < 1e-9 && Math.Abs(a[1] - b[1]) < 1e-9; }
    static void Add(List<double[]> list, double x, double y)
    {
        var p = new double[] { x, y };
        if (list.Count == 0 || !Same(list[list.Count - 1], p)) list.Add(p);
    }

    // Exact steel volume (m3) the model must have: Pappus on the wall profile, plus the rings less their holes.
    public static double ExpectedVolume(Section s)
    {
        List<double[]> p = Profile(s.Zones);
        double a = 0, mx = 0;
        for (int i = 0; i < p.Count; i++)
        {
            double[] u = p[i], w = p[(i + 1) % p.Count];
            double c = u[0] * w[1] - w[0] * u[1];
            a += c; mx += (u[0] + w[0]) * c;
        }
        a /= 2;
        double v = Math.Abs(2 * Math.PI * (mx / (6 * a)) * a);
        foreach (Flange fl in new[] { s.Bottom, s.Top }) if (fl != null) v += RingVolume(fl);
        return v;
    }
    public static double RingVolume(Flange fl)
    {
        return Math.PI / 4 * (Sq(fl.Od) - Sq(fl.Id) - fl.N * Sq(fl.Hole)) * fl.T / 1e9;
    }
    static double Sq(double x) { return x * x; }

    // Uses the SOLIDWORKS the user has open. If none is open, starts SOLIDWORKS normally (as from the Start menu, so it
    // is on screen and stays open for the user) and waits for it to register; only if that fails is it started
    // through COM. The runner passes the program path in STACK_SW_EXE.
    internal static ISldWorks Connect()
    {
        object app = null;
        try { app = Marshal.GetActiveObject("SldWorks.Application"); } catch (COMException) { }
        string exe = System.Environment.GetEnvironmentVariable("STACK_SW_EXE") ?? "";
        if (app == null && exe != "" && File.Exists(exe))
        {
            System.Diagnostics.Process.Start(exe);
            for (int i = 0; i < 360 && app == null; i++)   // up to 6 minutes
            {
                System.Threading.Thread.Sleep(1000);
                try { app = Marshal.GetActiveObject("SldWorks.Application"); } catch (COMException) { }
            }
        }
        if (app == null)
        {
            Type t = Type.GetTypeFromProgID("SldWorks.Application");
            if (t == null) throw new Exception("SOLIDWORKS is not installed on this computer.");
            app = Activator.CreateInstance(t);
        }
        var sw = (ISldWorks)app;
        for (int i = 0; i < 600 && !sw.StartupProcessCompleted; i++) System.Threading.Thread.Sleep(500);
        sw.Visible = true;
        sw.UserControl = true;   // SOLIDWORKS stays open and on screen for the user after the link finishes
        try { sw.FrameState = (int)swWindowState_e.swWindowMaximized; } catch (Exception) { }
        return sw;
    }

    // The three standard planes are the first RefPlane features of a new part (Front, Top, Right), whatever the language.
    // Front and Right meet in the stack axis; the third plane is square to it (Y-up and Z-up templates alike).
    static List<Feature> Planes(ModelDoc2 doc)
    {
        var planes = new List<Feature>();
        var f = (Feature)doc.FirstFeature();
        while (f != null && planes.Count < 3)
        {
            if (f.GetTypeName2() == "RefPlane") planes.Add(f);
            f = (Feature)f.GetNextFeature();
        }
        if (planes.Count < 3) throw new Exception("The part template has fewer than three reference planes.");
        return planes;
    }

    // Speed: no screen redraws and no FeatureManager tree updates while a part is being built (switched back on
    // before the part is shown and saved). Geometry checks use body boxes, not the screen, so nothing else changes.
    static void Quiet(ModelDoc2 doc, bool on)
    {
        try { var mv = (ModelView)doc.ActiveView; if (mv != null) mv.EnableGraphicsUpdate = !on; } catch (Exception) { }
        try { doc.FeatureManager.EnableFeatureTree = !on; doc.FeatureManager.EnableFeatureTreeWindow = !on; } catch (Exception) { }
    }

    static Feature Last(ModelDoc2 doc) { return (Feature)doc.FeatureByPositionReverse(0); }

    // A plane parallel to Top at elevation y (metres). flip = 0 or the flip option; the caller checks the result.
    static Feature LevelPlane(ModelDoc2 doc, Feature top, double y, int flip, string name)
    {
        if (Math.Abs(y) < 1e-9) return top;
        doc.ClearSelection2(true);
        if (!SelectPlane(doc, top)) throw new Exception("Could not select the Top plane.");
        doc.FeatureManager.InsertRefPlane((int)swRefPlaneReferenceConstraints_e.swRefPlaneReferenceConstraint_Distance | flip, Math.Abs(y), 0, 0, 0, 0);
        Feature p = Last(doc);
        if (p == null || p.GetTypeName2() != "RefPlane") throw new Exception("Could not create the plane at EL " + F(y, 3) + ".");
        p.Name = name;
        return p;
    }

    // Select a plane by name (as the SOLIDWORKS examples do); falls back to the feature's own Select2.
    static bool SelectPlane(ModelDoc2 doc, Feature plane)
    {
        if (doc.Extension.SelectByID2(plane.Name, "PLANE", 0, 0, 0, false, 0, null, 0)) return true;
        return plane.Select2(false, 0);
    }

    static void Delete(ModelDoc2 doc, Feature f)
    {
        if (f == null) return;
        doc.ClearSelection2(true);
        f.Select2(false, 0);
        doc.Extension.DeleteSelection2(0);
    }

    static Body2 BodyOf(Feature f)
    {
        var faces = (object[])f.GetFaces();
        if (faces == null || faces.Length == 0) return null;
        return (Body2)((Face2)faces[0]).GetBody();
    }

    // Extrude a sketch drawn on a plane at elevation y (metres) by depth, upward or downward. Which way SOLIDWORKS
    // offsets the plane and extrudes is checked on the finished body (its height range along the template's up
    // axis must be exactly as wanted); the other plane side or direction is tried if not. Separate bodies (no merge).
    static Feature ExtrudeAt(ModelDoc2 doc, Feature top, double y, double depth, bool goesUp, string name, Action<SketchManager> draw, int up)
    {
        double lo = goesUp ? y : y - depth, hi = goesUp ? y + depth : y;
        FeatureManager fm = doc.FeatureManager;
        string found = "";
        foreach (int flip in new[] { 0, (int)swRefPlaneReferenceConstraints_e.swRefPlaneReferenceConstraint_OptionFlip })
        {
            Feature plane = LevelPlane(doc, top, y, flip, name + " plane");
            doc.ClearSelection2(true);
            if (!SelectPlane(doc, plane)) throw new Exception("Could not select the plane for " + name + ".");
            SketchManager sk = doc.SketchManager;
            sk.InsertSketch(true);
            if (sk.ActiveSketch == null) throw new Exception("Could not open a sketch for " + name + ".");
            sk.AddToDB = true;
            draw(sk);
            sk.AddToDB = false;
            sk.InsertSketch(true);
            Feature sketch = Last(doc);
            sketch.Name = name + " sketch";
            foreach (bool dir in new[] { false, true })
            {
                doc.ClearSelection2(true);
                sketch.Select2(false, 0);
                Feature ext = fm.FeatureExtrusion3(true, false, dir, (int)swEndConditions_e.swEndCondBlind, 0, depth, 0,
                    false, false, false, false, 0, 0, false, false, false, false, false, true, true, 0, 0, false);
                if (ext == null) continue;
                Body2 b = BodyOf(ext);
                var box = b == null ? null : (double[])b.GetBodyBox();
                if (box != null)
                {
                    if (Math.Abs(box[up] - lo) < 5e-4 && Math.Abs(box[up + 3] - hi) < 5e-4)   // body boxes need not be tight; exact size is proven by the mass check
                    {
                        ext.Name = name;
                        List<Body2> bodies = BodiesOf(ext);
                        if (bodies.Count == 1) bodies[0].Name = name;
                        else for (int i = 0; i < bodies.Count; i++) bodies[i].Name = name + "#" + (i + 1);
                        return ext;
                    }
                    found += " [up " + up + "; x " + F(box[0], 3) + " to " + F(box[3], 3) + ", y " + F(box[1], 6) + " to " + F(box[4], 6) + ", z " + F(box[2], 6) + " to " + F(box[5], 6) + "]";
                }
                Delete(doc, ext);   // keeps the sketch
            }
            Delete(doc, sketch);
            if (plane != top) Delete(doc, plane);
        }
        throw new Exception("Could not place " + name + ": wanted EL " + F(lo, 4) + " to " + F(hi, 4) + " m, SOLIDWORKS gave" + (found == "" ? " no body" : found) + ".");
    }

    static List<Body2> BodiesOf(Feature f)
    {
        var list = new List<Body2>();
        var faces = (object[])f.GetFaces();
        if (faces == null) return list;
        foreach (object o in faces)
        {
            var b = (Body2)((Face2)o).GetBody();
            bool seen = false;
            foreach (Body2 x in list) if (x.Name == b.Name && ReferenceEquals(x, b)) seen = true;
            if (!seen && !list.Exists(delegate (Body2 x) { return x.Name == b.Name; })) list.Add(b);
        }
        return list;
    }

    // Annulus (OD, ID) with n holes on a PCD; first hole at angle a0 (radians). Sketch units metres.
    static void Annulus(SketchManager sk, double od, double id, int n, double pcd, double hole, double a0)
    {
        sk.CreateCircleByRadius(0, 0, 0, od / 2000.0);
        sk.CreateCircleByRadius(0, 0, 0, id / 2000.0);
        for (int i = 0; i < n; i++)
        {
            double a = a0 + 2 * Math.PI * i / n;
            sk.CreateCircleByRadius(pcd / 2000.0 * Math.Cos(a), pcd / 2000.0 * Math.Sin(a), 0, hole / 2000.0);
        }
    }

    // Closed polygon from points given as (radial, tangential) offsets, rotated to angle a. Metres.
    static void Rotated(SketchManager sk, double a, double[][] pts)
    {
        double c = Math.Cos(a), s = Math.Sin(a);
        for (int i = 0; i < pts.Length; i++)
        {
            double[] p = pts[i], q = pts[(i + 1) % pts.Length];
            sk.CreateLine(p[0] * c - p[1] * s, p[0] * s + p[1] * c, 0, q[0] * c - q[1] * s, q[0] * s + q[1] * c, 0);
        }
    }

    // Flange ring with bolt holes (holes straddle the centre lines: first hole half a pitch off the reference line),
    // extruded from the joint into the section: up from a bottom flange, down from a top flange.
    // Hole angles are measured from the shell sketch's radial direction (refPt), the same in every section and in
    // the base, so the holes of the two rings at a joint line up.
    static Feature FlangeRing(ModelDoc2 doc, Feature top, Flange fl, bool goesUp, string name, int up, double[] refPt)
    {
        return ExtrudeAt(doc, top, fl.El, fl.T / 1000.0, goesUp, name,
            delegate (SketchManager sk) { Annulus(sk, fl.Od, fl.Id, fl.N, fl.Pcd, fl.Hole, SketchAngle(sk, refPt) + Math.PI / fl.N); }, up);
    }

    static string FlangeName(Flange fl) { return "Flange EL " + F(fl.El, 3); }
    static string FlangeSize(Flange fl)
    {
        return "OD " + Mm(fl.Od) + " / ID " + Mm(fl.Id) + " x " + Mm(fl.T) + " THK, " + fl.N + " holes dia " + Mm(fl.Hole) +
               " on PCD " + Mm(fl.Pcd) + " for M" + Mm(fl.Bolt);
    }

    static void Prop(CustomPropertyManager pm, string name, string value)
    {
        // the material library's name is not part of the steel grade shown in a parts list
        if (name == "Material" && value != null) value = value.Replace(" (Stack Studio)", "").Trim();
        pm.Add3(name, (int)swCustomInfoType_e.swCustomInfoText, value, (int)swCustomPropertyAddOption_e.swCustomPropertyReplaceValue);
    }

    // Weldment cut list: one item per body; each named and given DESCRIPTION, SIZE and WEIGHT.
    // the descriptions (designation, size) of the many-body part just built, handed on to its split parts
    static Dictionary<string, string[]> lastInfo;
    static void DescribeCutList(ModelDoc2 doc, Dictionary<string, string[]> info, double density)
    {
        lastInfo = info;
        doc.ForceRebuild3(false);
        var f = (Feature)doc.FirstFeature();
        Feature folder = null;
        while (f != null) { if (f.GetTypeName2() == "SolidBodyFolder") { folder = f; break; } f = (Feature)f.GetNextFeature(); }
        if (folder == null) return;
        var bf = (BodyFolder)folder.GetSpecificFeature2();
        bf.SetAutomaticCutList(true);
        bf.UpdateCutList();
        var sub = (Feature)folder.GetFirstSubFeature();
        while (sub != null)
        {
            if (sub.GetTypeName2() == "CutListFolder")
            {
                var bodies = (object[])((BodyFolder)sub.GetSpecificFeature2()).GetBodies();
                if (bodies != null && bodies.Length > 0)
                {
                    var b = (Body2)bodies[0];
                    string key = b.Name;
                    if (bodyAlias.ContainsKey(key)) key = bodyAlias[key];
                    int hash = key.IndexOf('#');
                    if (hash > 0) key = key.Substring(0, hash);
                    if (info.ContainsKey(key))
                    {
                        try { sub.Name = key; } catch (Exception) { }
                        CustomPropertyManager pm = sub.CustomPropertyManager;
                        double kg = 0;
                        foreach (object o in bodies) kg += ((double[])((Body2)o).GetMassProperties(density))[5];
                        Prop(pm, "DESCRIPTION", info[key][0]);
                        Prop(pm, "SIZE", info[key][1]);
                        Prop(pm, "WEIGHT", F(kg, 1) + " kg");
                    }
                }
            }
            sub = (Feature)sub.GetNextSubFeature();
        }
    }

    static string materialDbUsed = null;

    // The library file, laid out like the libraries installed with SOLIDWORKS (solidworks materials.sldmat):
    // UTF-16, one Steel classification, one material. Density from the design; E and Poisson's ratio
    // IS 800:2007 cl 2.2.4.1; tensile and yield strength IS 2062:2011 Table 2, grade E250 (t < 20 mm).
    static void WriteMaterialDb(Data d)
    {
        string x =
"<?xml version=\"1.0\" encoding=\"UTF-16\" standalone=\"no\"?>\r\n" +
"<mstns:materials xmlns:mstns=\"http://www.solidworks.com/sldmaterials\" xmlns:msdata=\"urn:schemas-microsoft-com:xml-msdata\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" xmlns:sldcolorswatch=\"http://www.solidworks.com/sldcolorswatch\" version=\"2008.03\">\r\n" +
"  <curves id=\"curve0\">\r\n    <point x=\"1.0\" y=\"1.0\" />\r\n    <point x=\"2.0\" y=\"1.0\" />\r\n    <point x=\"3.0\" y=\"1.0\" />\r\n  </curves>\r\n" +
"  <classification name=\"Steel\">\r\n" +
"    <material name=\"" + d.Material + "\" matid=\"9001\" envdata=\"0\">\r\n" +
"      <shaders>\r\n        <pwshader2 name=\"carbon steel\" isNewShader=\"1\" path=\"\\metal\\steel\\carbon steel.p2m\" />\r\n        <cgshader2 name=\"SteelPlainCarbon\" />\r\n      </shaders>\r\n" +
"      <swatchcolor RGB=\"c0c0c0\">\r\n        <sldcolorswatch:Optical Ambient=\"1.000000\" Transparency=\"0.000000\" Diffuse=\"0.790000\" Specularity=\"0.880000\" Shininess=\"0.210000\" Emission=\"0.210000\" />\r\n      </swatchcolor>\r\n" +
"      <xhatch name=\"ANSI32 (Steel)\" angle=\"0.0\" scale=\"1.0\" />\r\n" +
"      <physicalproperties>\r\n" +
"        <EX displayname=\"Elastic Modulus\" value=\"2.0E+11\" />\r\n" +
"        <NUXY displayname=\"Poisson's Ratio\" value=\"0.3\" />\r\n" +
"        <DENS displayname=\"Density\" value=\"" + d.Density.ToString("R", IC) + "\" />\r\n" +
"        <SIGXT displayname=\"Tensile Strength\" value=\"4.10E+8\" />\r\n" +
"        <SIGYLD displayname=\"Yield Strength\" value=\"2.50E+8\" />\r\n" +
"      </physicalproperties>\r\n    </material>\r\n  </classification>\r\n</mstns:materials>\r\n";
        File.WriteAllText(d.MaterialDb, x, new UnicodeEncoding(false, true));
    }

    // Material from Stack Studio's own library. SOLIDWORKS looks for libraries in the folders listed under
    // Tools > Options > File Locations > Material Databases; the library is used by full path first, then copied
    // into the first of those folders that can be written to, and as a last resort that list gets Stack Studio's
    // folder added. Each way is checked by reading the material back.
    static void SetMaterial(ISldWorks sw, PartDoc part, string cfg, Data d)
    {
        string db;
        if (materialDbUsed != null)
        {
            part.SetMaterialPropertyName2(cfg, materialDbUsed, d.Material);
            if (part.GetMaterialPropertyName2(cfg, out db) == d.Material) return;
        }
        var tries = new List<string> { d.MaterialDb };
        string fileName = Path.GetFileName(d.MaterialDb);
        string list = sw.GetUserPreferenceStringValue((int)swUserPreferenceStringValue_e.swFileLocationsMaterialDatabases) ?? "";
        foreach (string folder in list.Split(';'))
        {
            string f = folder.Trim();
            if (f == "" || !Directory.Exists(f)) continue;
            try { File.Copy(d.MaterialDb, Path.Combine(f, fileName), true); tries.Add(Path.GetFileNameWithoutExtension(fileName)); tries.Add(fileName); break; }
            catch (Exception) { }
        }
        foreach (string t in tries)
        {
            part.SetMaterialPropertyName2(cfg, t, d.Material);
            if (part.GetMaterialPropertyName2(cfg, out db) == d.Material) { materialDbUsed = t; return; }
        }
        string mine = Path.GetDirectoryName(d.MaterialDb);
        if (list.IndexOf(mine, StringComparison.OrdinalIgnoreCase) < 0)
        {
            sw.SetUserPreferenceStringValue((int)swUserPreferenceStringValue_e.swFileLocationsMaterialDatabases, list.TrimEnd(';') + ";" + mine);
            foreach (string t in new[] { Path.GetFileNameWithoutExtension(fileName), fileName, d.MaterialDb })
            {
                part.SetMaterialPropertyName2(cfg, t, d.Material);
                if (part.GetMaterialPropertyName2(cfg, out db) == d.Material) { materialDbUsed = t; return; }
            }
        }
        throw new Exception("SOLIDWORKS did not accept the material " + d.Material + " from " + d.MaterialDb + " (material folders: " + list + ").");
    }

    static ModelDoc2 BuildSection(ISldWorks sw, string template, Data d, Section s, string file, out double mass, out double volume)
    {
        var doc = (ModelDoc2)sw.NewDocument(template, 0, 0, 0);
        if (doc == null) throw new Exception("SOLIDWORKS could not create a new part from " + template);
        Quiet(doc, true);
        FeatureManager fm = doc.FeatureManager;
        List<Feature> planes = Planes(doc);   // [0] Front (XY), [1] Top (XZ), [2] Right (YZ)
        fm.InsertWeldmentFeature();

        doc.ClearSelection2(true);
        if (!planes[0].Select2(false, 0) || !planes[2].Select2(true, 0)) throw new Exception("Could not select the Front and Right planes.");
        if (!doc.InsertAxis2(true)) throw new Exception("Could not create the stack axis.");
        Feature axis = Last(doc);
        axis.Name = "Stack axis";

        // Shell wall
        List<double[]> poly = Profile(s.Zones);
        doc.ClearSelection2(true);
        planes[0].Select2(false, 0);
        SketchManager sk = doc.SketchManager;
        sk.InsertSketch(true);
        double[] refPt = SketchToModel(sk, 1, 0);   // radial direction of the shell sketch (the Front plane's x), at 1 m
        sk.AddToDB = true;
        for (int i = 0; i < poly.Count; i++)
        {
            double[] a = poly[i], b = poly[(i + 1) % poly.Count];
            if (sk.CreateLine(a[0], a[1], 0, b[0], b[1], 0) == null) throw new Exception("Could not draw the shell profile.");
        }
        sk.AddToDB = false;
        sk.InsertSketch(true);
        Feature sketch = Last(doc);
        sketch.Name = "Shell profile";
        doc.ClearSelection2(true);
        sketch.Select2(false, 0);
        axis.Select2(true, 16);
        Feature shell = fm.FeatureRevolve2(true, true, false, false, false, false,
            (int)swEndConditions_e.swEndCondBlind, (int)swEndConditions_e.swEndCondBlind, 2 * Math.PI, 0,
            false, false, 0, 0, 0, 0, 0, true, true, true);
        if (shell == null) throw new Exception("SOLIDWORKS could not revolve the shell of section " + s.No + ".");
        shell.Name = "Shell";
        Body2 sb = BodyOf(shell);
        if (sb == null) throw new Exception("SOLIDWORKS made no shell body for section " + s.No + ".");
        sb.Name = "Shell";
        // Which model axis is "up" depends on the part template (Y-up or Z-up). The shell spans exactly its section's
        // elevations along the up axis; find it there and use it to check the flange rings.
        var sbox = (double[])sb.GetBodyBox();
        int up = -1;
        for (int k = 0; k < 3; k++)
            if (Math.Abs(sbox[k] - s.ElBottom) < 5e-4 && Math.Abs(sbox[k + 3] - s.ElTop) < 5e-4) up = k;
        if (up < 0) throw new Exception("The shell of section " + s.No + " is not at its elevations (box " + F(sbox[0], 3) + ", " + F(sbox[1], 3) + ", " + F(sbox[2], 3) + " to " + F(sbox[3], 3) + ", " + F(sbox[4], 3) + ", " + F(sbox[5], 3) + ").");

        var info = new Dictionary<string, string[]>();
        var size = new StringBuilder();
        foreach (Zone z in s.Zones)
        {
            if (size.Length > 0) size.Append("; ");
            size.Append("EL " + F(z.ElBottom, 3) + "-" + F(z.ElTop, 3) + " ID " + Mm(z.IdBottom) + (Math.Abs(z.IdBottom - z.IdTop) > 1e-6 ? "-" + Mm(z.IdTop) : "") + " x " + Mm(z.T) + " THK");
        }
        info["Shell"] = new[] { "Shell, section " + s.No + " (EL " + F(s.ElBottom, 3) + " to " + F(s.ElTop, 3) + " m)", size.ToString() };

        if (s.Bottom != null)
        {
            string n = FlangeName(s.Bottom) + " (bottom)";
            FlangeRing(doc, planes[1], s.Bottom, true, n, up, refPt);
            info[n] = new[] { "Flange ring, bottom of section " + s.No, FlangeSize(s.Bottom) };
        }
        if (s.Top != null)
        {
            string n = FlangeName(s.Top) + " (top)";
            FlangeRing(doc, planes[1], s.Top, false, n, up, refPt);
            info[n] = new[] { "Flange ring, top of section " + s.No, FlangeSize(s.Top) };
        }

        // Material: written by Stack Studio as its own library, with the design's density.
        string cfg = doc.ConfigurationManager.ActiveConfiguration.Name;
        SetMaterial(sw, (PartDoc)doc, cfg, d);

        DescribeCutList(doc, info, d.Density);

        CustomPropertyManager pp = doc.Extension.get_CustomPropertyManager("");
        Prop(pp, "Description", "Chimney shell section " + s.No + ", EL " + F(s.ElBottom, 3) + " to " + F(s.ElTop, 3) + " m");
        Prop(pp, "Design", d.Name);
        Prop(pp, "Material", d.Material);
        Prop(pp, "Made by", "Stack Studio");

        doc.ForceRebuild3(false);
        doc.ClearSelection2(true);
        doc.ShowNamedView2("", (int)swStandardViews_e.swIsometricView);
        Quiet(doc, false);
        doc.ViewZoomtofit2();

        var mp = (MassProperty)doc.Extension.CreateMassProperty();
        mass = mp == null ? 0 : mp.Mass;
        volume = mp == null ? 0 : mp.Volume;
        Prop(pp, "Weight", F(mass, 1) + " kg");

        int errors = 0, warnings = 0;
        if (!doc.Extension.SaveAs3(file, (int)swSaveAsVersion_e.swSaveAsCurrentVersion,
            (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings))
            throw new Exception("SOLIDWORKS could not save " + file + " (error code " + errors + "). Is a file of that name open in SOLIDWORKS?");
        return doc;
    }


    // Outer radius of the shell (metres) at elevation el, plate thickness square to the plate (as Profile).
    public static double OuterR(List<Zone> zones, double el)
    {
        foreach (Zone z in zones)
            if (el >= z.ElBottom - 1e-9 && el <= z.ElTop + 1e-9)
            {
                double rib = z.IdBottom / 2000.0, rit = z.IdTop / 2000.0, h = z.ElTop - z.ElBottom;
                double tn = z.T / 1000.0 * Math.Sqrt(1 + Math.Pow((rib - rit) / h, 2));
                return rib + (rit - rib) * (el - z.ElBottom) / h + tn;
            }
        throw new Exception("No shell zone at EL " + F(el, 3));
    }

    // Base chair as modelled (rules confirmed by Veda, 20 Nov 2026):
    //   base plate under the shell (top at EL 0, the shell bottom); gussets from the base plate up to the top plate,
    //   from the shell's outside to the plate edge, inner edge following the shell; top plate ID = shell OD + 2 mm
    //   where the design value would cut into the shell; bolts on the PCD midway between gussets (as the Stack
    //   Studio drawings), projecting above the top plate by the design projection, anchor plate at the buried end.
    public class BaseLayout
    {
        public double TopId, GussetIn0, GussetInH, GussetOut, ElTopPlate, ElBoltTop, ElBoltBottom;
    }
    public static BaseLayout Layout(Data d)
    {
        BaseChair b = d.Base;
        var L = new BaseLayout();
        double rs0 = OuterR(d.Zones, d.Zones[0].ElBottom), rsH = OuterR(d.Zones, d.Zones[0].ElBottom + b.GussetH / 1000.0);
        // the top plate sits at the top of the gussets: it must clear the shell there (shell OD + 2 mm, whole mm)
        L.TopId = Math.Max(b.TopId, Math.Ceiling(rsH * 2000.0 + 2));
        L.GussetIn0 = rs0; L.GussetInH = rsH;
        L.GussetOut = Math.Min(b.PlateOd, b.TopOd) / 2000.0;
        if (L.GussetOut <= Math.Max(rs0, rsH)) throw new Exception("The base plates do not reach beyond the shell; no room for gussets.");
        L.ElTopPlate = b.GussetH / 1000.0;
        L.ElBoltTop = L.ElTopPlate + b.TopT / 1000.0 + b.BoltProj / 1000.0;
        L.ElBoltBottom = L.ElBoltTop - b.BoltL / 1000.0;
        return L;
    }
    public static double[] BaseVolumes(Data d)   // base plate, top plate, gussets, bolts, anchor plates (m3)
    {
        BaseChair b = d.Base; BaseLayout L = Layout(d);
        double bp = Math.PI / 4 * (Sq(b.PlateOd) - Sq(b.PlateId) - b.BoltN * Sq(b.Hole)) * b.PlateT / 1e9;
        double tp = Math.PI / 4 * (Sq(b.TopOd) - Sq(L.TopId) - b.BoltN * Sq(b.Hole)) * b.TopT / 1e9;
        double ga = b.GussetH / 1000.0 * (L.GussetOut - (L.GussetIn0 + L.GussetInH) / 2);
        double g = b.GussetN * ga * b.GussetT / 1000.0;
        double bo = b.BoltN * Math.PI / 4 * Sq(b.BoltD) * b.BoltL / 1e9;
        double an = b.BoltN * (Sq(b.AnchorSide) - Math.PI / 4 * Sq(b.BoltD)) * b.AnchorT / 1e9;
        return new[] { bp, tp, g, bo, an };
    }

    static IMathUtility mathUtil;

    // Angle (radians, in the sketch's own axes) of a model point, for the sketch now open.
    static double SketchAngle(SketchManager sk, double[] modelPt)
    {
        var p = (MathPoint)mathUtil.CreatePoint(modelPt);
        p = (MathPoint)p.MultiplyTransform(sk.ActiveSketch.ModelToSketchTransform);
        var a = (double[])p.ArrayData;
        return Math.Atan2(a[1], a[0]);
    }

    // Model coordinates of a point given in the open sketch's own axes.
    static double[] SketchToModel(SketchManager sk, double x, double y)
    {
        var p = (MathPoint)mathUtil.CreatePoint(new double[] { x, y, 0 });
        p = (MathPoint)p.MultiplyTransform((MathTransform)sk.ActiveSketch.ModelToSketchTransform.Inverse());
        return (double[])p.ArrayData;
    }


    // ---- Drawing in model coordinates on planes through the stack axis (no patterns needed) ----
    // The frame is read from a sketch on the Front plane: O (origin), Ex (the sketch's x, used as the 0 deg radial
    // direction everywhere), Up (the sketch's y = elevation, as the shell profile), En = Ex x Up (the 90 deg radial).
    public class Frame { public double[] O, Ex, Up, En; }
    static double[] Sub(double[] a, double[] b) { return new[] { a[0] - b[0], a[1] - b[1], a[2] - b[2] }; }
    static double[] Cross(double[] a, double[] b) { return new[] { a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0] }; }
    static Frame ReadFrame(SketchManager sk)
    {
        var f = new Frame();
        f.O = SketchToModel(sk, 0, 0);
        f.Ex = Sub(SketchToModel(sk, 1, 0), f.O);
        f.Up = Sub(SketchToModel(sk, 0, 1), f.O);
        f.En = Cross(f.Ex, f.Up);
        return f;
    }
    // Model point at radius r in direction theta (radians from Ex towards En), elevation y.
    static double[] At(Frame f, double r, double theta, double y)
    {
        double c = Math.Cos(theta), s = Math.Sin(theta);
        return new[] { f.O[0] + r * (c * f.Ex[0] + s * f.En[0]) + y * f.Up[0], f.O[1] + r * (c * f.Ex[1] + s * f.En[1]) + y * f.Up[1], f.O[2] + r * (c * f.Ex[2] + s * f.En[2]) + y * f.Up[2] };
    }
    static double[] ToSketch(SketchManager sk, double[] m)
    {
        var p = (MathPoint)mathUtil.CreatePoint(m);
        p = (MathPoint)p.MultiplyTransform(sk.ActiveSketch.ModelToSketchTransform);
        return (double[])p.ArrayData;
    }
    // Closed polygon through model points, drawn in the open sketch.
    static void PolyModel(SketchManager sk, double[][] m)
    {
        var q = new double[m.Length][];
        for (int i = 0; i < m.Length; i++) q[i] = ToSketch(sk, m[i]);
        for (int i = 0; i < q.Length; i++) sk.CreateLine(q[i][0], q[i][1], 0, q[(i + 1) % q.Length][0], q[(i + 1) % q.Length][1], 0);
    }
    // Opens a sketch on a plane through the stack axis at angle theta (theta and theta + 180 deg lie in the same
    // plane). theta = 0 is the Front plane itself. Other planes are made at an angle to the Front plane through the
    // axis; each candidate is checked by projecting the point at 1 m in direction theta into the sketch (it must lie on
    // the plane), and dropped if not. Returns the plane; the sketch is left open for drawing.
    static Feature OpenAxialSketch(ModelDoc2 doc, Feature front, Feature axis, Frame f, double theta, string name)
    {
        SketchManager sk = doc.SketchManager;
        double t = theta % Math.PI; if (t < 0) t += Math.PI;
        if (t < 1e-9 || Math.PI - t < 1e-9)
        {
            doc.ClearSelection2(true);
            front.Select2(false, 0);
            sk.InsertSketch(true);
            return front;
        }
        double[] probe = At(f, 1.0, theta, 0);
        foreach (double ang in new[] { t, Math.PI - t })
            foreach (int flip in new[] { 0, (int)swRefPlaneReferenceConstraints_e.swRefPlaneReferenceConstraint_OptionFlip })
            {
                doc.ClearSelection2(true);
                if (!doc.Extension.SelectByID2(axis.Name, "AXIS", 0, 0, 0, false, 0, null, 0)) axis.Select2(false, 0);
                if (!doc.Extension.SelectByID2(front.Name, "PLANE", 0, 0, 0, true, 1, null, 0)) front.Select2(true, 1);
                doc.FeatureManager.InsertRefPlane((int)swRefPlaneReferenceConstraints_e.swRefPlaneReferenceConstraint_Coincident, 0,
                    (int)swRefPlaneReferenceConstraints_e.swRefPlaneReferenceConstraint_Angle | flip, ang, 0, 0);
                Feature plane = Last(doc);
                if (plane == null || plane.GetTypeName2() != "RefPlane") continue;
                plane.Name = name + " plane";
                doc.ClearSelection2(true);
                SelectPlane(doc, plane);
                sk.InsertSketch(true);
                if (sk.ActiveSketch != null && Math.Abs(ToSketch(sk, probe)[2]) < 1e-6) return plane;
                // wrong plane: leave the (empty) sketch, delete it and the plane
                if (sk.ActiveSketch != null)
                {
                    sk.InsertSketch(true);
                    Feature sk0 = Last(doc);
                    if (sk0 != null && sk0.GetTypeName2() == "ProfileFeature") Delete(doc, sk0);
                }
                Delete(doc, plane);
            }
        throw new Exception("Could not make a plane through the stack axis at " + F(theta * 180 / Math.PI, 1) + " deg for " + name + ".");
    }
    static Feature CloseSketch(ModelDoc2 doc, string name)
    {
        doc.SketchManager.InsertSketch(true);
        Feature sk = Last(doc);
        sk.Name = name + " sketch";
        return sk;
    }
    static Feature ExtrudeMid(ModelDoc2 doc, Feature sketch, double depth, string name)
    {
        doc.ClearSelection2(true);
        sketch.Select2(false, 0);
        Feature e = doc.FeatureManager.FeatureExtrusion3(true, false, false, (int)swEndConditions_e.swEndCondMidPlane, 0, depth, 0,
            false, false, false, false, 0, 0, false, false, false, false, false, true, true, 0, 0, false);
        if (e == null) throw new Exception("SOLIDWORKS could not extrude " + name + ".");
        e.Name = name;
        return e;
    }

    static ModelDoc2 BuildBase(ISldWorks sw, string template, Data d, string file, out double mass, out double volume)
    {
        BaseChair b = d.Base; BaseLayout L = Layout(d);
        var doc = (ModelDoc2)sw.NewDocument(template, 0, 0, 0);
        if (doc == null) throw new Exception("SOLIDWORKS could not create a new part from " + template);
        Quiet(doc, true);
        FeatureManager fm = doc.FeatureManager;
        List<Feature> planes = Planes(doc);
        fm.InsertWeldmentFeature();
        doc.ClearSelection2(true);
        if (!planes[0].Select2(false, 0) || !planes[2].Select2(true, 0)) throw new Exception("Could not select the Front and Right planes.");
        if (!doc.InsertAxis2(true)) throw new Exception("Could not create the stack axis.");
        Feature axis = Last(doc);
        axis.Name = "Stack axis";

        // Gussets: drawn in planes through the stack axis, two per plane (theta and theta + 180 deg), outline in model
        // coordinates (inner edge following the shell), thickness both sides of the plane. Gusset 1 at the 0 deg line.
        Frame fr = null;
        int up = -1;
        for (int k = 0; k < b.GussetN; k++)
        {
            double th = 2 * Math.PI * k / b.GussetN;
            bool paired = b.GussetN % 2 == 0;
            if (paired && k >= b.GussetN / 2) break;
            if (fr == null)
            {
                doc.ClearSelection2(true);
                planes[0].Select2(false, 0);
                doc.SketchManager.InsertSketch(true);
                fr = ReadFrame(doc.SketchManager);
            }
            else OpenAxialSketch(doc, planes[0], axis, fr, th, "Gusset " + (k + 1));
            SketchManager sg = doc.SketchManager;
            sg.AddToDB = true;
            foreach (double tt in paired ? new[] { th, th + Math.PI } : new[] { th })
                PolyModel(sg, new[] { At(fr, L.GussetIn0, tt, 0), At(fr, L.GussetOut, tt, 0), At(fr, L.GussetOut, tt, L.ElTopPlate), At(fr, L.GussetInH, tt, L.ElTopPlate) });
            sg.AddToDB = false;
            Feature gsk = CloseSketch(doc, "Gusset " + (k + 1));
            Feature ge = ExtrudeMid(doc, gsk, b.GussetT / 1000.0, "Gusset " + (k + 1));
            if (up < 0)
            {
                var gbox = (double[])BodyOf(ge).GetBodyBox();
                for (int q = 0; q < 3; q++) if (Math.Abs(gbox[q] - 0) < 5e-4 && Math.Abs(gbox[q + 3] - L.ElTopPlate) < 5e-4) up = q;
                if (up < 0) throw new Exception("The gusset is not between EL 0 and the top plate.");
            }
        }
        // name every gusset body "Gusset#n" (identical bodies make one cut-list item)
        int gn = 0;
        foreach (object o in (object[])((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, false))
            ((Body2)o).Name = "Gusset#" + (++gn);
        if (gn != b.GussetN) throw new Exception("Expected " + b.GussetN + " gussets, SOLIDWORKS made " + gn + ".");
        double[] gc = At(fr, 1.0, 0, 0);   // the 0 deg line (gusset 1), at the stack base

        Feature top = planes[1];
        // Bolts midway between gussets. The seed gusset's direction is read in each level sketch's own axes.
        Func<SketchManager, double> boltA0 = delegate (SketchManager s2) { return SketchAngle(s2, gc) + Math.PI / b.BoltN; };

        ExtrudeAt(doc, top, 0, b.PlateT / 1000.0, false, "Base plate",
            delegate (SketchManager s2) { Annulus(s2, b.PlateOd, b.PlateId, b.BoltN, b.Pcd, b.Hole, boltA0(s2)); }, up);
        ExtrudeAt(doc, top, L.ElTopPlate, b.TopT / 1000.0, true, "Top plate",
            delegate (SketchManager s2) { Annulus(s2, b.TopOd, L.TopId, b.BoltN, b.Pcd, b.Hole, boltA0(s2)); }, up);
        ExtrudeAt(doc, top, L.ElBoltBottom, b.BoltL / 1000.0, true, "Foundation bolt",
            delegate (SketchManager s2)
            {
                double a0 = boltA0(s2);
                for (int i = 0; i < b.BoltN; i++)
                {
                    double a = a0 + 2 * Math.PI * i / b.BoltN;
                    s2.CreateCircleByRadius(b.Pcd / 2000.0 * Math.Cos(a), b.Pcd / 2000.0 * Math.Sin(a), 0, b.BoltD / 2000.0);
                }
            }, up);
        ExtrudeAt(doc, top, L.ElBoltBottom + AnchorUp, b.AnchorT / 1000.0, true, "Anchor plate",
            delegate (SketchManager s2)
            {
                double a0 = boltA0(s2), h = b.AnchorSide / 2000.0, rp = b.Pcd / 2000.0;
                for (int i = 0; i < b.BoltN; i++)
                {
                    double a = a0 + 2 * Math.PI * i / b.BoltN;
                    Rotated(s2, a, new[] { new[] { rp - h, -h }, new[] { rp + h, -h }, new[] { rp + h, h }, new[] { rp - h, h } });
                    s2.CreateCircleByRadius(rp * Math.Cos(a), rp * Math.Sin(a), 0, b.BoltD / 2000.0);
                }
            }, up);

        string cfg = doc.ConfigurationManager.ActiveConfiguration.Name;
        SetMaterial(sw, (PartDoc)doc, cfg, d);
        var info = new Dictionary<string, string[]>();
        info["Base plate"] = new[] { "Base plate", "OD " + Mm(b.PlateOd) + " / ID " + Mm(b.PlateId) + " x " + Mm(b.PlateT) + " THK, " + b.BoltN + " holes dia " + Mm(b.Hole) + " on PCD " + Mm(b.Pcd) };
        info["Top plate"] = new[] { "Top plate (chair)", "OD " + Mm(b.TopOd) + " / ID " + Mm(L.TopId) + " x " + Mm(b.TopT) + " THK, " + b.BoltN + " holes dia " + Mm(b.Hole) + " on PCD " + Mm(b.Pcd) };
        info["Gusset"] = new[] { "Gusset (chair)", Mm((L.GussetOut - L.GussetIn0) * 1000) + " (bottom) / " + Mm((L.GussetOut - L.GussetInH) * 1000) + " (top) x " + Mm(b.GussetH) + " high x " + Mm(b.GussetT) + " THK" };
        info["Foundation bolt"] = new[] { "Foundation bolt", "M" + Mm(b.BoltD) + " x " + Mm(b.BoltL) + " LG" };
        info["Anchor plate"] = new[] { "Anchor plate", Mm(b.AnchorSide) + " x " + Mm(b.AnchorSide) + " x " + Mm(b.AnchorT) + " THK, centre hole dia " + Mm(b.BoltD) };
        DescribeCutList(doc, info, d.Density);
        CustomPropertyManager pp = doc.Extension.get_CustomPropertyManager("");
        Prop(pp, "Description", "Chimney base: base plate, chair (gussets, top plate), foundation bolts and anchor plates");
        Prop(pp, "Design", d.Name);
        Prop(pp, "Material", d.Material);
        Prop(pp, "Made by", "Stack Studio");
        doc.ForceRebuild3(false);
        doc.ClearSelection2(true);
        doc.ShowNamedView2("", (int)swStandardViews_e.swIsometricView);
        Quiet(doc, false);
        doc.ViewZoomtofit2();
        var mp = (MassProperty)doc.Extension.CreateMassProperty();
        mass = mp == null ? 0 : mp.Mass;
        volume = mp == null ? 0 : mp.Volume;
        Prop(pp, "Weight", F(mass, 1) + " kg");
        int errors = 0, warnings = 0;
        if (!doc.Extension.SaveAs3(file, (int)swSaveAsVersion_e.swSaveAsCurrentVersion,
            (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings))
            throw new Exception("SOLIDWORKS could not save " + file + " (error code " + errors + "). Is a file of that name open in SOLIDWORKS?");
        return doc;
    }


    // ---------------- Platforms ----------------
    // Construction follows Veda drawing A23 1067_CHD_001 (chimney 700 x 30 m), adopted by Veda as the standard
    // (20 Nov 2026); sizes of the deck from Stack Studio (platform EL = deck top, ID and OD as designed, 360 deg):
    //   chequered plate 5 THK deck; outer ring ISMC 100 rolled (web at the deck edge, flanges inward) under the deck;
    //   6 radial ISMC 100 from the shell to the ring; hexagon of ISMC 100 round the shell, corners on the radials
    //   231.5 mm out from the shell (A23 1067: 590 sides for a 717 mm shell); handrail 1000 high: 6 posts 32 NB(M)
    //   on the radials, top rail 32 NB(M), mid rail 20 NB(M) at 500; toe flat 100 x 6 round the deck edge.
    //   ISMC 100: 100 x 50, web 5.0, flange 7.5 (IS 808:2021), modelled with parallel flanges (area 11.75 cm2).
    //   Pipes IS 1239-1:2004 Table 4 (medium): 32 NB OD 42.45 (mean of 42.9 / 42.0) x 3.2; 20 NB OD 26.9 x 2.6.
    //   Not yet modelled: knee braces ISA 75 x 75 x 5, pad plates and bolts, the ladder opening in the deck.
    const double ChD = 0.100, ChB = 0.050, ChTw = 0.005, ChTf = 0.0075, DeckT = 0.005;
    const double P32 = 0.04245, T32 = 0.0032, P20 = 0.0269, T20 = 0.0026, RailH = 1.0, MidH = 0.5, ToeH = 0.100, ToeT = 0.006;
    const double HexOffset = 0.2315;
    const int Radials = 6;

    public class PlatformLayout { public double Rs, Rin, Rout, Rh, Apothem, HexSide, RadialL, Rpost, PostH, Ych, Ycb; }
    public static PlatformLayout PLayout(Data d, Platform p)
    {
        var L = new PlatformLayout();
        L.Rs = OuterR(d.Zones, p.El);
        L.Rin = p.Id / 2000.0; L.Rout = p.Od / 2000.0;
        L.Ych = p.El - DeckT; L.Ycb = L.Ych - ChD;
        L.Rh = L.Rs + HexOffset;
        L.Apothem = L.Rh * Math.Cos(Math.PI / 6);
        L.HexSide = L.Rh - ChB;   // between the radials' flanges
        L.RadialL = (L.Rout - ChTw) - L.Rs;
        L.Rpost = L.Rout - ChB / 2;
        L.PostH = RailH - P32;
        if (L.Rh + ChB >= L.Rout - ChB) throw new Exception("Platform " + p.No + " at EL " + F(p.El, 3) + " is too narrow for the standard hexagon and ring.");
        return L;
    }
    static double PipeA(double od, double t) { return Math.PI / 4 * (Sq(od) - Sq(od - 2 * t)); }
    static double ChA() { return 2 * ChB * ChTf + (ChD - 2 * ChTf) * ChTw; }
    // centroid of the channel measured from the web's back face
    static double ChXbar() { return (2 * ChB * ChTf * ChB / 2 + (ChD - 2 * ChTf) * ChTw * ChTw / 2) / ChA(); }
    static bool IsPart(Platform p) { return p.Sweep < 360 - 1e-6; }
    // Part platform: radials across the sweep, both ends included, no more than 60 deg apart (A23 1067 spacing).
    public static double[] PartAngles(Platform p)
    {
        double S = p.Sweep * Math.PI / 180, c = p.At * Math.PI / 180;   // At from the ladder line, clockwise on the plan seen from above (Veda plan sense; model Top view)
        int n = Math.Max(2, (int)Math.Ceiling(p.Sweep / 60 - 1e-9) + 1);
        var a = new double[n];
        for (int i = 0; i < n; i++) a[i] = c - S / 2 + S * i / (n - 1);
        return a;
    }
    const double EndGap = 0.100;   // end railing post 100 clear of the shell
    public static double[] PlatformVolumes(Data d, Platform p)   // deck, ring, radials, hexagon, posts, top rail, mid rail, toe (m3)
    {
        PlatformLayout L = PLayout(d, p);
        if (IsPart(p))
        {
            double frac = p.Sweep / 360, S = p.Sweep * Math.PI / 180;
            double[] a = PartAngles(p); int n = a.Length; double dA = S / (n - 1);
            double re = L.Rin + EndGap, topEnd = L.Rpost - re - P32, midEnd = L.Rpost - re - P32 / 2 - P20 / 2;
            return new[] {
                Math.PI * (Sq(L.Rout) - Sq(L.Rin)) * DeckT * frac,
                ChA() * S * (L.Rout - ChXbar()),
                n * ChA() * L.RadialL,
                (n - 1) * ChA() * (2 * L.Rh * Math.Sin(dA / 2) - ChB),
                (n + 2) * PipeA(P32, T32) * L.PostH,
                PipeA(P32, T32) * (S * L.Rpost + 2 * topEnd),
                PipeA(P20, T20) * (S * L.Rpost + 2 * midEnd),
                ToeH * ToeT * S * (L.Rout + ToeT / 2) };
        }
        double deck = Math.PI * (Sq(L.Rout) - Sq(L.Rin)) * DeckT;
        double ring = ChA() * 2 * Math.PI * (L.Rout - ChXbar());
        double rad = Radials * ChA() * L.RadialL;
        double hex = 6 * ChA() * L.HexSide;
        double posts = Radials * PipeA(P32, T32) * L.PostH;
        double top = PipeA(P32, T32) * 2 * Math.PI * L.Rpost;
        double mid = PipeA(P20, T20) * 2 * Math.PI * L.Rpost;
        double toe = ToeH * ToeT * 2 * Math.PI * (L.Rout + ToeT / 2);
        return new[] { deck, ring, rad, hex, posts, top, mid, toe };
    }

    static Feature Revolve(ModelDoc2 doc, Feature front, Feature axis, string name, Action<SketchManager> draw) { return Revolve(doc, front, axis, name, draw, 2 * Math.PI); }
    // A rolled flat ring (toe flat, canopy cone) leaves its seam open by SeamGap at its own radius, as the shell plates do,
    // so it can be sheet metal with a flat pattern. r = the ring's radius.
    static double RolledAngle(double r) { return 2 * Math.PI - SeamGap / Math.Max(r, 0.05); }
    static Feature Revolve(ModelDoc2 doc, Feature front, Feature axis, string name, Action<SketchManager> draw, double angle)
    {
        doc.ClearSelection2(true);
        front.Select2(false, 0);
        SketchManager sk = doc.SketchManager;
        sk.InsertSketch(true);
        sk.AddToDB = true;
        draw(sk);
        sk.AddToDB = false;
        sk.InsertSketch(true);
        Feature sketch = Last(doc);
        sketch.Name = name + " profile";
        doc.ClearSelection2(true);
        sketch.Select2(false, 0);
        axis.Select2(true, 16);
        Feature f = doc.FeatureManager.FeatureRevolve2(true, true, false, false, false, false,
            (int)swEndConditions_e.swEndCondBlind, (int)swEndConditions_e.swEndCondBlind, angle, 0,
            false, false, 0, 0, 0, 0, 0, false, true, true);
        if (f == null) throw new Exception("SOLIDWORKS could not revolve " + name + ".");
        f.Name = name;
        foreach (Body2 b in BodiesOf(f)) b.Name = name;
        return f;
    }
    static void Poly(SketchManager sk, double[][] p)
    {
        for (int i = 0; i < p.Length; i++) sk.CreateLine(p[i][0], p[i][1], 0, p[(i + 1) % p.Length][0], p[(i + 1) % p.Length][1], 0);
    }
    // Channel outline with its web's back face at x = xw, flanges towards +dir, from y = yb to yb + ChD.
    static double[][] Channel(double xw, double yb, int dir)
    {
        double s = dir, w = xw, f = xw + s * ChB, t = xw + s * ChTw, yt = yb + ChD;
        return new[] { new[] { w, yb }, new[] { f, yb }, new[] { f, yb + ChTf }, new[] { t, yb + ChTf }, new[] { t, yt - ChTf }, new[] { f, yt - ChTf }, new[] { f, yt }, new[] { w, yt } };
    }
    static void Ring(SketchManager sk, double r, double y, double od, double t)
    {
        sk.CreateCircleByRadius(r, y, 0, od / 2);
        sk.CreateCircleByRadius(r, y, 0, od / 2 - t);
    }
    // Circular pattern of a feature about the stack axis, n instances equally round 360 deg. Selection as the
    // SOLIDWORKS examples: the feature (mark 4) first, then the axis (mark 1); a second form is tried if the first fails.
    static Feature Pattern(ModelDoc2 doc, Feature axis, Feature seed, int n, string name)
    {
        FeatureManager fm = doc.FeatureManager;
        Feature pat = null;
        for (int attempt = 0; attempt < 4 && pat == null; attempt++)
        {
            doc.ClearSelection2(true);
            bool okSel;
            if (attempt % 2 == 0)
                okSel = doc.Extension.SelectByID2(seed.Name, "BODYFEATURE", 0, 0, 0, false, 4, null, 0)
                     && doc.Extension.SelectByID2(axis.Name, "AXIS", 0, 0, 0, true, 1, null, 0);
            else
                okSel = seed.Select2(false, 4) && axis.Select2(true, 1);
            if (!okSel) continue;
            if (attempt < 2) pat = fm.FeatureCircularPattern5(n, 2 * Math.PI, false, "NULL", false, true, false, false, false, false, 0, 0, "NULL", false);
            else pat = fm.FeatureCircularPattern4(n, 2 * Math.PI / n, false, "NULL", false, false, false);
        }
        if (pat == null) throw new Exception("SOLIDWORKS could not pattern " + name + " (" + seed.Name + " about " + axis.Name + ").");
        pat.Name = name;
        return pat;
    }
    static void NameNew(ModelDoc2 doc, Dictionary<string, bool> before, string name)
    {
        int i = 0;
        foreach (object o in (object[])((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, false))
        {
            var b = (Body2)o;
            if (before.ContainsKey(b.Name)) continue;
            b.Name = name + "#" + (++i);
        }
    }
    static Dictionary<string, bool> BodyNames(ModelDoc2 doc)   // (no HashSet: it needs System.Core, which Add-Type may not reference)
    {
        var h = new Dictionary<string, bool>();
        var arr = (object[])((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, false);
        if (arr != null) foreach (object o in arr) h[((Body2)o).Name] = true;
        return h;
    }

    static ModelDoc2 BuildPlatform(ISldWorks sw, string template, Data d, Platform p, string file, out double mass, out double volume)
    {
        if (IsPart(p)) return BuildPartPlatform(sw, template, d, p, file, out mass, out volume);
        PlatformLayout L = PLayout(d, p);
        var doc = (ModelDoc2)sw.NewDocument(template, 0, 0, 0);
        if (doc == null) throw new Exception("SOLIDWORKS could not create a new part from " + template);
        Quiet(doc, true);
        FeatureManager fm = doc.FeatureManager;
        List<Feature> planes = Planes(doc);
        fm.InsertWeldmentFeature();
        doc.ClearSelection2(true);
        if (!planes[0].Select2(false, 0) || !planes[2].Select2(true, 0)) throw new Exception("Could not select the Front and Right planes.");
        if (!doc.InsertAxis2(true)) throw new Exception("Could not create the stack axis.");
        Feature axis = Last(doc);
        axis.Name = "Stack axis";
        Feature front = planes[0];

        // Rings by revolving their sections about the stack axis (x = radius, y = elevation, as the shell)
        Revolve(doc, front, axis, "Deck", delegate (SketchManager sk) { Poly(sk, new[] { new[] { L.Rin, L.Ych }, new[] { L.Rout, L.Ych }, new[] { L.Rout, p.El }, new[] { L.Rin, p.El } }); });
        Revolve(doc, front, axis, "Outer ring", delegate (SketchManager sk) { Poly(sk, Channel(L.Rout, L.Ycb, -1)); });
        // the ladder flight that comes up through this platform (staggered ladders): an opening in the deck at it
        double[] thru = null;
        // a flight that comes up through this deck, or ends at it (the top platform: the ladder lands on the deck)
        foreach (double[] fl in LadderFlights(d)) if (fl[0] < p.El - 0.5 && fl[1] > p.El - 0.05) thru = fl;
        double openHw = HoopR + FlatT + 0.05, openR0 = 0, openTh = 0, openGap = 0;
        if (thru != null)
        {
            var tmpL = new Data(); tmpL.Zones = d.Zones; tmpL.Ladder = new Ladder { Bottom = thru[0], Top = thru[1], CageTop = thru[2] };
            openR0 = LLayout(tmpL).Rl - LegL / 2 - 0.05; openTh = thru[3];
            openGap = 2 * openHw / L.Rout;
        }
        platformCut = 0;
        {   // toe flat: a rolled flat, its own sheet-metal part (base flange round the deck edge, seam gap), so it flattens
            double gapT = thru != null ? openGap : SeamGap / L.Rout, wantT = (2 * Math.PI - gapT) / 2 * (Sq(L.Rout + ToeT) - Sq(L.Rout)) * ToeH;
            string tf = Path.Combine(Path.GetDirectoryName(file), Path.GetFileNameWithoutExtension(file) + " - Toe flat.SLDPRT");
            BuildBandPart(sw, template, d, tf, "Toe flat", "Toe flat, rolled", Mm(ToeH * 1000) + " x " + Mm(ToeT * 1000) + " flat, ID " + Mm(L.Rout * 2000), L.Ych, ToeT, ToeH, wantT,
                delegate (SketchManager sk, Frame f2)
                {
                    if (thru == null) { SeamArc(sk, f2, L.Rout, L.Ych, gapT); return; }
                    // the toe flat stops either side of the ladder opening
                    double[] a = ToSketch(sk, At(f2, L.Rout, openTh + gapT / 2, L.Ych)), b = ToSketch(sk, At(f2, L.Rout, openTh + 2 * Math.PI - gapT / 2, L.Ych)), m = ToSketch(sk, At(f2, L.Rout, openTh + Math.PI, L.Ych));
                    sk.Create3PointArc(a[0], a[1], 0, b[0], b[1], 0, m[0], m[1], 0);
                });
            extraInst.Add(new Inst(tf, 0, 0));
            platformToeLess = thru != null ? (RolledAngle(L.Rout) - (2 * Math.PI - gapT)) / 2 * (Sq(L.Rout + ToeT) - Sq(L.Rout)) * ToeH : 0;
        }
        platformBraceVol = 0;
        {
            var ba = new List<double>();
            for (int k = 0; k < Radials; k++) ba.Add(Math.PI / 6 + 2 * Math.PI * k / Radials);
            try { PlatformBraces(sw, template, d, p, L, file, ba); }
            catch (Exception ex) { platformBraceVol = 0; Log("  knee braces failed: " + ex.Message); sheetNotes.Add("Knee braces on P" + p.No + " not modelled (" + ex.Message + ")"); }
        }
        Revolve(doc, front, axis, "Top rail", delegate (SketchManager sk) { Ring(sk, L.Rpost, p.El + RailH - P32 / 2, P32, T32); });
        Revolve(doc, front, axis, "Mid rail", delegate (SketchManager sk) { Ring(sk, L.Rpost, p.El + MidH, P20, T20); });

        // Frame from a sketch on the Front plane (0 deg line = the Front plane's x)
        doc.ClearSelection2(true);
        front.Select2(false, 0);
        doc.SketchManager.InsertSketch(true);
        Frame fr = ReadFrame(doc.SketchManager);
        doc.SketchManager.InsertSketch(true);
        { Feature e0 = Last(doc); if (e0 != null && e0.GetTypeName2() == "ProfileFeature") Delete(doc, e0); }

        int hexN = 0;
        // Hexagon sides centred at 0, 60, ... deg (two per plane through the axis), section at the apothem,
        // flanges towards the shell, extruded both sides of the plane.
        for (int k = 0; k < 3; k++)
        {
            double phi = Math.PI / 3 * k;
            OpenAxialSketch(doc, front, axis, fr, phi, "Hexagon " + (k + 1));
            SketchManager sh = doc.SketchManager;
            sh.AddToDB = true;
            foreach (double tt in new[] { phi, phi + Math.PI })
            {
                double[][] c2 = Channel(L.Apothem, L.Ycb, -1);
                var m = new double[c2.Length][];
                for (int i = 0; i < c2.Length; i++) m[i] = At(fr, c2[i][0], tt, c2[i][1]);
                PolyModel(sh, m);
            }
            sh.AddToDB = false;
            Feature hsk = CloseSketch(doc, "Hexagon " + (k + 1));
            Feature he = ExtrudeMid(doc, hsk, L.HexSide, "Hexagon " + (k + 1));
            foreach (Body2 hb in BodiesOf(he)) hb.Name = "Hexagon member#" + (++hexN);
        }

        // Radial brackets at 30, 90, ... deg (on the hexagon corners). The channel section lies in the plane through
        // the axis square to the bracket; it is extruded from the shell to the ring, and the direction is checked.
        for (int k = 0; k < Radials; k++)
        {
            double th = Math.PI / 6 + 2 * Math.PI * k / Radials;
            Feature made = null;
            OpenAxialSketch(doc, front, axis, fr, th + Math.PI / 2, "Radial " + (k + 1));
            SketchManager sr = doc.SketchManager;
            sr.AddToDB = true;
            double[][] c3 = Channel(-ChTw / 2, L.Ycb, 1);
            var m3 = new double[c3.Length][];
            for (int i = 0; i < c3.Length; i++) m3[i] = At(fr, c3[i][0], th + Math.PI / 2, c3[i][1]);
            PolyModel(sr, m3);
            sr.AddToDB = false;
            Feature rsk = CloseSketch(doc, "Radial " + (k + 1));
            double[] want = At(fr, L.Rs + L.RadialL / 2, th, 0);
            string tried = "";
            foreach (int combo in new[] { 0, 3, 1, 2 })
            {
                bool dir = (combo & 1) != 0, flipOff = (combo & 2) != 0;   // extrude direction and start-offset side
                doc.ClearSelection2(true);
                rsk.Select2(false, 0);
                Feature e = fm.FeatureExtrusion3(true, false, dir, (int)swEndConditions_e.swEndCondBlind, 0, L.RadialL, 0,
                    false, false, false, false, 0, 0, false, false, false, false, false, true, true, (int)swStartConditions_e.swStartOffset, L.Rs, flipOff);
                if (e == null) continue;
                var bx = (double[])BodyOf(e).GetBodyBox();
                double[] c = { (bx[0] + bx[3]) / 2, (bx[1] + bx[4]) / 2, (bx[2] + bx[5]) / 2 };
                double[] dv = Sub(c, want);
                double off = 0; for (int q = 0; q < 3; q++) off += dv[q] * dv[q] - 0;
                // compare horizontally only (the section's vertical centre is not the deck level)
                double vUp = 0, upLen = 0; for (int q = 0; q < 3; q++) { vUp += dv[q] * fr.Up[q]; upLen += fr.Up[q] * fr.Up[q]; }
                double horiz = Math.Sqrt(Math.Max(off - vUp * vUp / upLen, 0));
                if (horiz < 0.03) { e.Name = "Radial bracket " + (k + 1); made = e; break; }
                tried += " " + F(horiz, 3);
                Delete(doc, e);
            }
            if (made == null) throw new Exception("Could not place radial bracket " + (k + 1) + " of platform " + p.No + " (off by" + tried + " m).");
            foreach (Body2 rb2 in BodiesOf(made)) rb2.Name = "Radial bracket#" + (k + 1);
        }
        if (hexN != 6) throw new Exception("Expected 6 hexagon members, SOLIDWORKS made " + hexN + ".");

        // Up axis from the deck (spans the deck thickness just under the platform EL)
        int up = -1;
        foreach (object o in (object[])((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, false))
        {
            var b = (Body2)o;
            if (b.Name != "Deck") continue;
            var bx = (double[])b.GetBodyBox();
            for (int k = 0; k < 3; k++) if (Math.Abs(bx[k] - L.Ych) < 5e-4 && Math.Abs(bx[k + 3] - p.El) < 5e-4) up = k;
        }
        if (up < 0) throw new Exception("The deck of platform " + p.No + " is not at its elevation.");
        double[] rc = At(fr, 1.0, Math.PI / 6, 0);   // first radial direction, for the posts

        // Handrail posts on the radials, on the deck
        ExtrudeAt(doc, planes[1], p.El, L.PostH, true, "Rail post",
            delegate (SketchManager s3)
            {
                double a0 = SketchAngle(s3, rc);
                for (int i = 0; i < Radials; i++)
                {
                    double a = a0 + 2 * Math.PI * i / Radials;
                    s3.CreateCircleByRadius(L.Rpost * Math.Cos(a), L.Rpost * Math.Sin(a), 0, P32 / 2);
                    s3.CreateCircleByRadius(L.Rpost * Math.Cos(a), L.Rpost * Math.Sin(a), 0, P32 / 2 - T32);
                }
            }, up);

        // the ladder opening: through the deck, outer ring and handrails, from in front of the stiles to past the edge
        if (thru != null)
        {
            platformCut = CutOpening(doc, planes[1], fr, up, openTh, openR0, L.Rout + 0.30, openHw, L.Ycb - 0.05, p.El + RailH + 0.10, "Ladder opening");
            Log("  ladder opening in P" + p.No + ": " + Mm(2 * openHw * 1000) + " wide, " + F(platformCut * 1e6, 0) + " cm3 cut");
        }

        string cfg = doc.ConfigurationManager.ActiveConfiguration.Name;
        SetMaterial(sw, (PartDoc)doc, cfg, d);
        string chs = "ISMC 100 x 50 (IS 808)";
        var info = new Dictionary<string, string[]>();
        info["Deck"] = new[] { "Chequered plate deck", "OD " + Mm(p.Od) + " / ID " + Mm(p.Id) + " x 5 THK" };
        info["Outer ring"] = new[] { "Outer ring, rolled", chs + ", web OD " + Mm(L.Rout * 2000) };
        info["Radial bracket"] = new[] { "Radial bracket", chs + " x " + Mm(L.RadialL * 1000) + " LG" };
        info["Hexagon member"] = new[] { "Hexagon member round the shell", chs + " x " + Mm(L.HexSide * 1000) + " LG" };
        info["Rail post"] = new[] { "Rail post", "32 NB (M) pipe x " + Mm(L.PostH * 1000) + " LG (IS 1239)" };
        info["Top rail"] = new[] { "Top rail, rolled", "32 NB (M) pipe, centre dia " + Mm(L.Rpost * 2000) + " (IS 1239)" };
        info["Mid rail"] = new[] { "Mid rail, rolled", "20 NB (M) pipe, centre dia " + Mm(L.Rpost * 2000) + " (IS 1239)" };
        info["Toe flat"] = new[] { "Toe flat, rolled", "100 x 6 flat, ID " + Mm(L.Rout * 2000) };
        DescribeCutList(doc, info, d.Density);
        CustomPropertyManager pp = doc.Extension.get_CustomPropertyManager("");
        Prop(pp, "Description", "Platform " + p.No + " at EL " + F(p.El, 3) + " m (deck top), OD " + Mm(p.Od) + ", to Veda standard A23 1067");
        Prop(pp, "Design", d.Name);
        Prop(pp, "Material", d.Material);
        Prop(pp, "Made by", "Stack Studio");
        doc.ForceRebuild3(false);
        doc.ClearSelection2(true);
        doc.ShowNamedView2("", (int)swStandardViews_e.swIsometricView);
        Quiet(doc, false);
        doc.ViewZoomtofit2();
        var mp = (MassProperty)doc.Extension.CreateMassProperty();
        mass = mp == null ? 0 : mp.Mass;
        volume = mp == null ? 0 : mp.Volume;
        Prop(pp, "Weight", F(mass, 1) + " kg");
        int errors = 0, warnings = 0;
        if (!doc.Extension.SaveAs3(file, (int)swSaveAsVersion_e.swSaveAsCurrentVersion,
            (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings))
            throw new Exception("SOLIDWORKS could not save " + file + " (error code " + errors + "). Is a file of that name open in SOLIDWORKS?");
        return doc;
    }


    // ---------------- Part platform (sweep under 360 deg) ----------------
    // Same members as the full platform, cut to the sweep and centred on the angle At (deg, 0 = ladder line, positive
    // clockwise on the plan). Rings, deck, toe and rails are revolved mid-plane by the sweep from a
    // profile in the plane through the axis at the centre angle. At runs clockwise on the plan seen from above, as
    // the Veda plan angles (theta from Ex towards En is clockwise in the SOLIDWORKS Top view). Radials at both ends and no more than 60 deg apart;
    // the inner frame is one straight ISMC between each pair of radials (the full platform's hexagon is the 60 deg case).
    // Each end has a rail post 100 clear of the shell (on the deck ID) and a top and mid rail back to the ring posts.
    // Stated for Veda to confirm: end radial flanges face into the platform; end rails as above; no end toe flat.
    static Feature RevolveMid(ModelDoc2 doc, Feature front, Feature axis, Frame fr, double centre, double sweep, string name, Action<SketchManager, Func<double, double, double[]>> draw)
    {
        OpenAxialSketch(doc, front, axis, fr, centre, name);
        SketchManager sk = doc.SketchManager;
        sk.AddToDB = true;
        draw(sk, delegate (double r, double y) { return ToSketch(sk, At(fr, r, centre, y)); });
        sk.AddToDB = false;
        Feature sketch = CloseSketch(doc, name);
        Feature f = null;
        for (int attempt = 0; attempt < 2 && f == null; attempt++)
        {
            doc.ClearSelection2(true);
            sketch.Select2(false, 0);
            axis.Select2(true, 16);
            if (attempt == 0)
                f = doc.FeatureManager.FeatureRevolve2(true, true, false, false, false, false,
                    (int)swEndConditions_e.swEndCondMidPlane, (int)swEndConditions_e.swEndCondBlind, sweep, 0,
                    false, false, 0, 0, 0, 0, 0, false, true, true);
            else
                f = doc.FeatureManager.FeatureRevolve2(false, true, false, false, false, false,
                    (int)swEndConditions_e.swEndCondBlind, (int)swEndConditions_e.swEndCondBlind, sweep / 2, sweep / 2,
                    false, false, 0, 0, 0, 0, 0, false, true, true);
        }
        if (f == null) throw new Exception("SOLIDWORKS could not revolve " + name + ".");
        f.Name = name;
        foreach (Body2 b in BodiesOf(f)) b.Name = name;
        return f;
    }
    static void PolyS(SketchManager sk, double[][] q)
    {
        for (int i = 0; i < q.Length; i++) sk.CreateLine(q[i][0], q[i][1], 0, q[(i + 1) % q.Length][0], q[(i + 1) % q.Length][1], 0);
    }
    // Member along the radial line at angle th: section drawn in the plane through the axis square to the line
    // (x = across the line, towards th + 90 deg; y = elevation), extruded from radius r0 by len. Direction checked.
    static Feature RadialMember(ModelDoc2 doc, Feature front, Feature axis, Frame fr, double th, double r0, double len, string name, Platform p, Action<SketchManager, Func<double, double, double[]>> draw)
    { return RadialMember(doc, front, axis, fr, th, r0, len, name, p, draw, 0); }
    static Feature RadialMember(ModelDoc2 doc, Feature front, Feature axis, Frame fr, double th, double r0, double len, string name, Platform p, Action<SketchManager, Func<double, double, double[]>> draw, double across)
    {
        OpenAxialSketch(doc, front, axis, fr, th + Math.PI / 2, name);
        SketchManager sk = doc.SketchManager;
        sk.AddToDB = true;
        draw(sk, delegate (double x, double y) { return ToSketch(sk, At(fr, x, th + Math.PI / 2, y)); });
        sk.AddToDB = false;
        Feature rsk = CloseSketch(doc, name);
        double[] want = At(fr, r0 + len / 2, th, 0);
        if (across != 0) { double[] sd = Sub(At(fr, across, th + Math.PI / 2, 0), At(fr, 0, th, 0)); want = new[] { want[0] + sd[0], want[1] + sd[1], want[2] + sd[2] }; }
        string tried = "";
        foreach (int combo in new[] { 0, 3, 1, 2 })
        {
            bool dir = (combo & 1) != 0, flipOff = (combo & 2) != 0;
            doc.ClearSelection2(true);
            rsk.Select2(false, 0);
            Feature e = doc.FeatureManager.FeatureExtrusion3(true, false, dir, (int)swEndConditions_e.swEndCondBlind, 0, len, 0,
                false, false, false, false, 0, 0, false, false, false, false, false, true, true, (int)swStartConditions_e.swStartOffset, r0, flipOff);
            if (e == null) continue;
            var bx = (double[])BodyOf(e).GetBodyBox();
            double[] c = { (bx[0] + bx[3]) / 2, (bx[1] + bx[4]) / 2, (bx[2] + bx[5]) / 2 };
            double[] dv = Sub(c, want);
            double off = 0, vUp = 0, upLen = 0;
            for (int q = 0; q < 3; q++) { off += dv[q] * dv[q]; vUp += dv[q] * fr.Up[q]; upLen += fr.Up[q] * fr.Up[q]; }
            double horiz = Math.Sqrt(Math.Max(off - vUp * vUp / upLen, 0));
            if (horiz < 0.03) { e.Name = name; return e; }
            tried += " " + F(horiz, 3);
            Delete(doc, e);
        }
        throw new Exception("Could not place " + name + " of platform " + p.No + " (off by" + tried + " m).");
    }
    // A round hole along the radial line th (sideways v, at elevation z) through whatever lies between r0 and r0 + len:
    // a cut extrusion, tried both ways and checked by the volume it removes.
    static void RadialHole(ModelDoc2 doc, Feature front, Feature axis, Frame fr, double th, double r0, double len, double od, double v, double z, string name)
    {
        OpenAxialSketch(doc, front, axis, fr, th + Math.PI / 2, name);
        SketchManager sk = doc.SketchManager;
        sk.AddToDB = true;
        double[] c = ToSketch(sk, At(fr, v, th + Math.PI / 2, z));
        sk.CreateCircleByRadius(c[0], c[1], 0, od / 2);
        sk.AddToDB = false;
        Feature rsk = CloseSketch(doc, name);
        double before = PartSolidVolume(doc), want = Math.PI / 4 * od * od * len;
        string tried = "";
        foreach (int combo in new[] { 0, 3, 1, 2 })
        {
            bool dir = (combo & 1) != 0, flipOff = (combo & 2) != 0;
            doc.ClearSelection2(true);
            rsk.Select2(false, 0);
            Feature e = doc.FeatureManager.FeatureCut4(true, false, dir, (int)swEndConditions_e.swEndCondBlind, 0, len, 0,
                false, false, false, false, 0, 0, false, false, false, false, false, false, true, false, false, false,
                (int)swStartConditions_e.swStartOffset, r0, flipOff, false);
            if (e == null) { tried += " [none]"; continue; }
            double removed = before - PartSolidVolume(doc);
            if (Math.Abs(removed / want - 1) < 0.05) { e.Name = name; return; }
            tried += " " + F(removed / want, 2);
            Delete(doc, e);
        }
        throw new Exception("Could not cut " + name + " (removed / wanted:" + tried + ").");
    }
    static ModelDoc2 BuildPartPlatform(ISldWorks sw, string template, Data d, Platform p, string file, out double mass, out double volume)
    {
        PlatformLayout L = PLayout(d, p);
        double S = p.Sweep * Math.PI / 180, C = p.At * Math.PI / 180;
        double[] ang = PartAngles(p); int n = ang.Length; double dA = S / (n - 1);
        double re = L.Rin + EndGap;
        var doc = (ModelDoc2)sw.NewDocument(template, 0, 0, 0);
        if (doc == null) throw new Exception("SOLIDWORKS could not create a new part from " + template);
        Quiet(doc, true);
        List<Feature> planes = Planes(doc);
        doc.FeatureManager.InsertWeldmentFeature();
        doc.ClearSelection2(true);
        if (!planes[0].Select2(false, 0) || !planes[2].Select2(true, 0)) throw new Exception("Could not select the Front and Right planes.");
        if (!doc.InsertAxis2(true)) throw new Exception("Could not create the stack axis.");
        Feature axis = Last(doc);
        axis.Name = "Stack axis";
        Feature front = planes[0];
        doc.ClearSelection2(true);
        front.Select2(false, 0);
        doc.SketchManager.InsertSketch(true);
        Frame fr = ReadFrame(doc.SketchManager);
        doc.SketchManager.InsertSketch(true);
        { Feature e0 = Last(doc); if (e0 != null && e0.GetTypeName2() == "ProfileFeature") Delete(doc, e0); }

        RevolveMid(doc, front, axis, fr, C, S, "Deck", delegate (SketchManager sk, Func<double, double, double[]> P) { PolyS(sk, new[] { P(L.Rin, L.Ych), P(L.Rout, L.Ych), P(L.Rout, p.El), P(L.Rin, p.El) }); });
        RevolveMid(doc, front, axis, fr, C, S, "Outer ring", delegate (SketchManager sk, Func<double, double, double[]> P)
        {
            double[][] c = Channel(L.Rout, L.Ycb, -1); var q = new double[c.Length][];
            for (int i = 0; i < c.Length; i++) q[i] = P(c[i][0], c[i][1]);
            PolyS(sk, q);
        });
        {   // toe flat over the platform's sweep: its own sheet-metal part (base flange), so it flattens
            double wantT = S / 2 * (Sq(L.Rout + ToeT) - Sq(L.Rout)) * ToeH;
            string tf = Path.Combine(Path.GetDirectoryName(file), Path.GetFileNameWithoutExtension(file) + " - Toe flat.SLDPRT");
            BuildBandPart(sw, template, d, tf, "Toe flat", "Toe flat, rolled", Mm(ToeH * 1000) + " x " + Mm(ToeT * 1000) + " flat, ID " + Mm(L.Rout * 2000), L.Ych, ToeT, ToeH, wantT,
                delegate (SketchManager sk, Frame f2)
                {
                    double[] a = ToSketch(sk, At(f2, L.Rout, C - S / 2, L.Ych)), b = ToSketch(sk, At(f2, L.Rout, C + S / 2, L.Ych)), m = ToSketch(sk, At(f2, L.Rout, C, L.Ych));
                    sk.Create3PointArc(a[0], a[1], 0, b[0], b[1], 0, m[0], m[1], 0);
                });
            extraInst.Add(new Inst(tf, 0, 0));
        }
        Action<SketchManager, Func<double, double, double[]>, double, double, double, double> pipe = delegate (SketchManager sk, Func<double, double, double[]> P, double r, double y, double od, double t)
        {
            double[] c = P(r, y);
            sk.CreateCircleByRadius(c[0], c[1], 0, od / 2);
            sk.CreateCircleByRadius(c[0], c[1], 0, od / 2 - t);
        };
        RevolveMid(doc, front, axis, fr, C, S, "Top rail", delegate (SketchManager sk, Func<double, double, double[]> P) { pipe(sk, P, L.Rpost, p.El + RailH - P32 / 2, P32, T32); });
        RevolveMid(doc, front, axis, fr, C, S, "Mid rail", delegate (SketchManager sk, Func<double, double, double[]> P) { pipe(sk, P, L.Rpost, p.El + MidH, P20, T20); });

        // Inner frame: one straight member between each pair of radials, at the apothem, flanges towards the shell.
        double ap = L.Rh * Math.Cos(dA / 2), side = 2 * L.Rh * Math.Sin(dA / 2) - ChB;
        for (int k = 0; k < n - 1; k++)
        {
            double phi = (ang[k] + ang[k + 1]) / 2;
            OpenAxialSketch(doc, front, axis, fr, phi, "Frame " + (k + 1));
            SketchManager sh = doc.SketchManager;
            sh.AddToDB = true;
            double[][] c2 = Channel(ap, L.Ycb, -1);
            var m = new double[c2.Length][];
            for (int i = 0; i < c2.Length; i++) m[i] = At(fr, c2[i][0], phi, c2[i][1]);
            PolyModel(sh, m);
            sh.AddToDB = false;
            Feature hsk = CloseSketch(doc, "Frame " + (k + 1));
            Feature he = ExtrudeMid(doc, hsk, side, "Frame " + (k + 1));
            foreach (Body2 hb in BodiesOf(he)) hb.Name = "Frame member#" + (k + 1);
        }

        // Radials: end ones with the web on the end line and flanges into the platform; the others centred on their line.
        for (int k = 0; k < n; k++)
        {
            double xw = k == 0 || k == n - 1 ? 0 : -ChTw / 2; int dir = k == n - 1 ? -1 : 1;
            Feature e = RadialMember(doc, front, axis, fr, ang[k], L.Rs, L.RadialL, "Radial bracket " + (k + 1), p,
                delegate (SketchManager sk, Func<double, double, double[]> P)
                {
                    double[][] c = Channel(xw, L.Ycb, dir); var q = new double[c.Length][];
                    for (int i = 0; i < c.Length; i++) q[i] = P(c[i][0], c[i][1]);
                    PolyS(sk, q);
                });
            foreach (Body2 rb in BodiesOf(e)) rb.Name = "Radial bracket#" + (k + 1);
        }
        // End rails, top and mid, from the inner end post to the ring posts.
        for (int k = 0; k < 2; k++)
        {
            double th = k == 0 ? ang[0] : ang[n - 1];
            Feature t = RadialMember(doc, front, axis, fr, th, re + P32 / 2, L.Rpost - re - P32, "End top rail " + (k + 1), p,
                delegate (SketchManager sk, Func<double, double, double[]> P) { pipe(sk, P, 0, p.El + RailH - P32 / 2, P32, T32); });
            foreach (Body2 b in BodiesOf(t)) b.Name = "End top rail#" + (k + 1);
            Feature m2 = RadialMember(doc, front, axis, fr, th, re + P32 / 2, L.Rpost - re - P32 / 2 - P20 / 2, "End mid rail " + (k + 1), p,
                delegate (SketchManager sk, Func<double, double, double[]> P) { pipe(sk, P, 0, p.El + MidH, P20, T20); });
            foreach (Body2 b in BodiesOf(m2)) b.Name = "End mid rail#" + (k + 1);
        }

        int up = -1;
        foreach (object o in (object[])((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, false))
        {
            var b = (Body2)o;
            if (b.Name != "Deck") continue;
            var bx = (double[])b.GetBodyBox();
            for (int k = 0; k < 3; k++) if (Math.Abs(bx[k] - L.Ych) < 5e-4 && Math.Abs(bx[k + 3] - p.El) < 5e-4) up = k;
        }
        if (up < 0) throw new Exception("The deck of platform " + p.No + " is not at its elevation.");
        // Posts: on every radial at the ring, and one at each end near the shell. Each direction is found in the
        // sketch separately (the level sketch may be mirrored against the plan).
        ExtrudeAt(doc, planes[1], p.El, L.PostH, true, "Rail post",
            delegate (SketchManager s3)
            {
                var spots = new List<double[]>();
                for (int i = 0; i < n; i++) spots.Add(new[] { L.Rpost, ang[i] });
                spots.Add(new[] { re, ang[0] }); spots.Add(new[] { re, ang[n - 1] });
                foreach (double[] sp in spots)
                {
                    double a = SketchAngle(s3, At(fr, 1.0, sp[1], 0));
                    s3.CreateCircleByRadius(sp[0] * Math.Cos(a), sp[0] * Math.Sin(a), 0, P32 / 2);
                    s3.CreateCircleByRadius(sp[0] * Math.Cos(a), sp[0] * Math.Sin(a), 0, P32 / 2 - T32);
                }
            }, up);

        string cfg = doc.ConfigurationManager.ActiveConfiguration.Name;
        SetMaterial(sw, (PartDoc)doc, cfg, d);
        string chs = "ISMC 100 x 50 (IS 808)", sw0 = F(p.Sweep, 0) + " deg";
        var info = new Dictionary<string, string[]>();
        info["Deck"] = new[] { "Chequered plate deck, " + sw0, "OD " + Mm(p.Od) + " / ID " + Mm(p.Id) + " x 5 THK" };
        info["Outer ring"] = new[] { "Outer ring, rolled, " + sw0, chs + ", web OD " + Mm(L.Rout * 2000) };
        info["Radial bracket"] = new[] { "Radial bracket", chs + " x " + Mm(L.RadialL * 1000) + " LG" };
        info["Frame member"] = new[] { "Inner frame member", chs + " x " + Mm(side * 1000) + " LG" };
        info["Rail post"] = new[] { "Rail post", "32 NB (M) pipe x " + Mm(L.PostH * 1000) + " LG (IS 1239)" };
        info["Top rail"] = new[] { "Top rail, rolled, " + sw0, "32 NB (M) pipe, centre dia " + Mm(L.Rpost * 2000) + " (IS 1239)" };
        info["Mid rail"] = new[] { "Mid rail, rolled, " + sw0, "20 NB (M) pipe, centre dia " + Mm(L.Rpost * 2000) + " (IS 1239)" };
        info["End top rail"] = new[] { "End top rail", "32 NB (M) pipe x " + Mm((L.Rpost - re - P32) * 1000) + " LG (IS 1239)" };
        info["End mid rail"] = new[] { "End mid rail", "20 NB (M) pipe x " + Mm((L.Rpost - re - P32 / 2 - P20 / 2) * 1000) + " LG (IS 1239)" };
        info["Toe flat"] = new[] { "Toe flat, rolled, " + sw0, "100 x 6 flat, ID " + Mm(L.Rout * 2000) };
        DescribeCutList(doc, info, d.Density);
        CustomPropertyManager pp = doc.Extension.get_CustomPropertyManager("");
        Prop(pp, "Description", "Platform " + p.No + " at EL " + F(p.El, 3) + " m (deck top), OD " + Mm(p.Od) + ", " + sw0 + " centred at " + F(p.At, 0) + " deg, to Veda standard A23 1067");
        Prop(pp, "Design", d.Name);
        Prop(pp, "Material", d.Material);
        Prop(pp, "Made by", "Stack Studio");
        doc.ForceRebuild3(false);
        doc.ClearSelection2(true);
        doc.ShowNamedView2("", (int)swStandardViews_e.swIsometricView);
        Quiet(doc, false);
        doc.ViewZoomtofit2();
        var mp = (MassProperty)doc.Extension.CreateMassProperty();
        mass = mp == null ? 0 : mp.Mass;
        volume = mp == null ? 0 : mp.Volume;
        Prop(pp, "Weight", F(mass, 1) + " kg");
        int errors = 0, warnings = 0;
        if (!doc.Extension.SaveAs3(file, (int)swSaveAsVersion_e.swSaveAsCurrentVersion,
            (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings))
            throw new Exception("SOLIDWORKS could not save " + file + " (error code " + errors + "). Is a file of that name open in SOLIDWORKS?");
        return doc;
    }

    // ======================= Separate parts and sub-assemblies (shell sections and base) =======================
    // Every piece is its own part file, modelled in its real place for its first use; further uses of the same part are
    // the same file turned about the stack axis and/or moved up it (Inst). Plates are sheet metal (flat patterns for
    // cutting and rolling); bolts are plain parts. Each sub-assembly holds its pieces fixed in place (fully defined).
    public class Inst { public string File; public double Rot, Dz, Ta, Tb; public Inst(string f, double rot, double dz) { File = f; Rot = rot; Dz = dz; } }   // Ta, Tb: further move along Ex and En
    // Build log next to the assembly, written as the build goes, so a SOLIDWORKS crash still shows the last step.
    static string buildLog;
    internal static void Log(string what)
    {
        if (buildLog == null) return;
        try { File.AppendAllText(buildLog, DateTime.Now.ToString("HH:mm:ss") + "  " + what + System.Environment.NewLine); } catch (Exception) { }
    }
    const double AnchorUp = 0.100;   // anchor plate 100 above the foundation bolt's end (Veda standard, as on the drawing)
    static List<string> sheetNotes = new List<string>();   // pieces SOLIDWORKS would not make in sheet metal (made solid instead)
    const double SeamGap = 0.0002;   // the rolled shell plates' longitudinal seam (0.2 mm, so the sheet metal profile is open)
    const double SeamAt = Math.PI / 2;   // seam at 90 deg

    class NewPartCtx { public ModelDoc2 Doc; public List<Feature> Planes; public Feature Axis; public Frame Fr; public int Up; }
    static NewPartCtx NewPart(ISldWorks sw, string template) { return NewPart(sw, template, null); }
    // knownFrame: the model frame read earlier from a visible part made from the same template. A part made without a
    // window cannot have its frame read from a sketch, so the split passes it in.
    static NewPartCtx NewPart(ISldWorks sw, string template, Frame knownFrame)
    {
        var c = new NewPartCtx();
        c.Doc = (ModelDoc2)sw.NewDocument(template, 0, 0, 0);
        if (c.Doc == null) throw new Exception("SOLIDWORKS could not create a new part from " + template);
        Quiet(c.Doc, true);
        c.Planes = Planes(c.Doc);
        c.Doc.ClearSelection2(true);
        if (!c.Planes[0].Select2(false, 0) || !c.Planes[2].Select2(true, 0)) throw new Exception("Could not select the Front and Right planes.");
        if (!c.Doc.InsertAxis2(true)) throw new Exception("Could not create the stack axis.");
        c.Axis = Last(c.Doc);
        c.Axis.Name = "Stack axis";
        c.Doc.ClearSelection2(true);
        if (knownFrame != null) c.Fr = knownFrame;
        else
        {
            c.Planes[0].Select2(false, 0);
            c.Doc.SketchManager.InsertSketch(true);
            c.Fr = ReadFrame(c.Doc.SketchManager);
            c.Doc.SketchManager.InsertSketch(true);
            { Feature e0 = Last(c.Doc); if (e0 != null && e0.GetTypeName2() == "ProfileFeature") Delete(c.Doc, e0); }
        }
        c.Up = 0; for (int k = 1; k < 3; k++) if (Math.Abs(c.Fr.Up[k]) > Math.Abs(c.Fr.Up[c.Up])) c.Up = k;
        return c;
    }
    static void TryFullyDefine(SketchManager sk)
    {
        try { sk.FullyDefineSketch(true, true, 1023, true, 1, null, 1, null, 1, 1); } catch (Exception) { }
    }
    static double FinishPart(ISldWorks sw, ModelDoc2 doc, Data d, string file, string desc, string size, out double volume)
    {
        string cfg = doc.ConfigurationManager.ActiveConfiguration.Name;
        SetMaterial(sw, (PartDoc)doc, cfg, d);
        CustomPropertyManager pp = doc.Extension.get_CustomPropertyManager("");
        Prop(pp, "Description", desc);
        Prop(pp, "Size", size);
        Prop(pp, "Design", d.Name);
        Prop(pp, "Material", d.Material);
        Prop(pp, "Made by", "Stack Studio");
        doc.ForceRebuild3(false);
        doc.ClearSelection2(true);
        doc.ShowNamedView2("", (int)swStandardViews_e.swIsometricView);
        Quiet(doc, false);
        doc.ViewZoomtofit2();
        var mp = (MassProperty)doc.Extension.CreateMassProperty();
        double mass = mp == null ? 0 : mp.Mass;
        volume = mp == null ? 0 : mp.Volume;
        Prop(pp, "Weight", F(mass, 1) + " kg");
        FlatCheck(doc, pp, Path.GetFileNameWithoutExtension(file), volume);
        int errors = 0, warnings = 0;
        if (!doc.Extension.SaveAs3(file, (int)swSaveAsVersion_e.swSaveAsCurrentVersion,
            (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings))
            throw new Exception("SOLIDWORKS could not save " + file + " (error code " + errors + "). Is a file of that name open in SOLIDWORKS?");
        return mass;
    }
    // Sheet-metal parts: flattened once during the build to prove they flatten (as the shop will press Flatten),
    // the flat blank measured and written to the part (FlatSize, FlatArea), then folded again. A part that does not
    // flatten is reported. Parts without a flat pattern (sections, pipes, solids) are left alone.
    static readonly List<string> flatFails = new List<string>();
    // thickness of a body across direction n (extreme points both ways; a ring has no vertices to measure)
    static double SpreadAlong(Body2 b, double[] n)
    {
        double x, y, z, hi, lo;
        if (!b.GetExtremePoint(n[0], n[1], n[2], out x, out y, out z)) return 0;
        hi = x * n[0] + y * n[1] + z * n[2];
        if (!b.GetExtremePoint(-n[0], -n[1], -n[2], out x, out y, out z)) return 0;
        lo = x * n[0] + y * n[1] + z * n[2];
        return hi - lo;
    }
    // true when the part's flat pattern unsuppresses without error and gives a single flat body; folded again after
    static bool Flattens(ModelDoc2 doc)
    {
        Feature flat = null;
        for (Feature f = (Feature)doc.FirstFeature(); f != null; f = (Feature)f.GetNextFeature())
            if (f.GetTypeName2() == "FlatPattern") flat = f;
        if (flat == null) return false;
        try
        {
            flat.SetSuppression2((int)swFeatureSuppressionAction_e.swUnSuppressFeature, (int)swInConfigurationOpts_e.swThisConfiguration, null);
            doc.ForceRebuild3(false);
            bool warn;
            if (flat.GetErrorCode2(out warn) != 0) return false;
            object[] bs = ((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, true) as object[];
            if (bs == null || bs.Length != 1) return false;
            var b = (Body2)bs[0];
            double v = ((double[])b.GetMassProperties(1))[3], big = 0; double[] n0 = null;
            foreach (object fo in (object[])b.GetFaces())
            {
                var fc = (Face2)fo; var sf = (Surface)fc.GetSurface();
                if (sf.IsPlane() && fc.GetArea() > big) { big = fc.GetArea(); var pr = (double[])sf.PlaneParams; n0 = new[] { pr[0], pr[1], pr[2] }; }
            }
            if (n0 == null) return false;
            double t = SpreadAlong(b, n0);
            return t > 0 && v / big > 0.7 * t && v / big < 1.3 * t;
        }
        catch (Exception) { return false; }
        finally
        {
            try { flat.SetSuppression2((int)swFeatureSuppressionAction_e.swSuppressFeature, (int)swInConfigurationOpts_e.swThisConfiguration, null); doc.ForceRebuild3(false); } catch (Exception) { }
        }
    }
    static void FlatCheck(ModelDoc2 doc, CustomPropertyManager pp, string name, double volume)
    {
        Feature flat = null;
        bool sheet = false; string types = "";
        for (Feature f = (Feature)doc.FirstFeature(); f != null; f = (Feature)f.GetNextFeature())
        {
            string tn = f.GetTypeName2();
            if (tn == "FlatPattern") { flat = f; break; }
            if (tn == "SheetMetal" || tn == "SMBaseFlange" || tn.IndexOf("Bend", StringComparison.OrdinalIgnoreCase) >= 0) sheet = true;
            if (types.Length < 400) types += tn + " ";
        }
        if (flat == null)
        {
            if (name.IndexOf("toe", StringComparison.OrdinalIgnoreCase) >= 0 || name.IndexOf("hoop", StringComparison.OrdinalIgnoreCase) >= 0) Log("    " + name + ": features " + types.Trim());
            if (sheet) { Log("    " + name + ": sheet metal without a Flat-Pattern feature (" + types.Trim() + ")"); flatFails.Add(name + " (no flat pattern)"); }
            return;
        }
        string what = "";
        try
        {
            flat.SetSuppression2((int)swFeatureSuppressionAction_e.swUnSuppressFeature, (int)swInConfigurationOpts_e.swThisConfiguration, null);
            doc.ForceRebuild3(false);
            bool warn;
            int err = flat.GetErrorCode2(out warn);
            object[] bs = ((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, true) as object[];
            Body2 b = bs != null && bs.Length > 0 ? (Body2)bs[0] : null;
            // flat = every planar face of the body parallel to one plane, and no curved faces but hole walls
            double[] n0 = null; double big = 0, curvedArea = 0, area = 0;
            if (b != null)
                foreach (object fo in (object[])b.GetFaces())
                {
                    var fc = (Face2)fo; var sf = (Surface)fc.GetSurface(); double a = fc.GetArea(); area += a;
                    if (sf.IsPlane()) { var pr = (double[])sf.PlaneParams; if (a > big) { big = a; n0 = new[] { pr[0], pr[1], pr[2] }; } }
                    else curvedArea += a;
                }
            double t = 0;
            if (n0 != null && b != null)
            {
                t = SpreadAlong(b, n0);
            }
            bool isFlat = err == 0 && b != null && n0 != null && t > 0 && volume / big > 0.7 * t && volume / big < 1.3 * t;
            if (isFlat)
            {
                // blank size: extent along two directions in the flat plane (the longest straight edge and across it)
                double[] u = null; double longest = 0;
                foreach (object eo in (object[])b.GetEdges())
                {
                    var e = (Edge)eo; var cv = (Curve)e.GetCurve();
                    if (cv == null || !cv.IsLine()) continue;
                    var cp = (CurveParamData)e.GetCurveParams3(); var a0 = (double[])cp.StartPoint; var a1 = (double[])cp.EndPoint;
                    double[] dv = { a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2] };
                    double dn = dv[0] * n0[0] + dv[1] * n0[1] + dv[2] * n0[2];
                    dv = new[] { dv[0] - dn * n0[0], dv[1] - dn * n0[1], dv[2] - dn * n0[2] };
                    double L = Math.Sqrt(Dot(dv, dv));
                    if (L > longest) { longest = L; u = new[] { dv[0] / L, dv[1] / L, dv[2] / L }; }
                }
                if (u == null) { u = Math.Abs(n0[0]) < 0.9 ? new[] { 1.0, 0, 0 } : new[] { 0, 1.0, 0 }; double dn = Dot(u, n0); u = Unit(new[] { u[0] - dn * n0[0], u[1] - dn * n0[1], u[2] - dn * n0[2] }); }
                double[] w = Cross(n0, u);
                double ulo = double.MaxValue, uhi = double.MinValue, wlo = double.MaxValue, whi = double.MinValue;
                foreach (double[] dir in new[] { u, w })
                    foreach (int sgn in new[] { 1, -1 })
                    {
                        double[] dd = { sgn * dir[0], sgn * dir[1], sgn * dir[2] };
                        double ex, ey, ez;
                        var ep = b.GetExtremePoint(dd[0], dd[1], dd[2], out ex, out ey, out ez) ? new[] { ex, ey, ez } : null;
                        if (ep == null) continue;
                        double proj = Dot(ep, dir);
                        if (dir == u) { ulo = Math.Min(ulo, proj); uhi = Math.Max(uhi, proj); } else { wlo = Math.Min(wlo, proj); whi = Math.Max(whi, proj); }
                    }
                double L1 = Math.Max(uhi - ulo, whi - wlo), L2 = Math.Min(uhi - ulo, whi - wlo);
                double flatArea = volume / t;   // the plate's area, holes deducted
                Prop(pp, "FlatSize", Mm(L1 * 1000) + " x " + Mm(L2 * 1000) + " x " + Mm(t * 1000) + " THK");
                Prop(pp, "FlatArea", F(flatArea, 3) + " m2");
                what = "flattens: blank " + Mm(L1 * 1000) + " x " + Mm(L2 * 1000) + ", area " + F(flatArea, 3) + " m2";
            }
            else
            {
                what = "DOES NOT FLATTEN (error " + err + (b == null ? ", no body" : string.Format(IC, ", spread {0:0.0} mm vs {1:0.0} thick", t * 1000, big > 0 ? volume / big * 1000 : 0)) + ")";
                flatFails.Add(name);
            }
        }
        catch (Exception ex) { what = "flatten check failed: " + ex.Message; flatFails.Add(name); }
        finally
        {
            try { flat.SetSuppression2((int)swFeatureSuppressionAction_e.swSuppressFeature, (int)swInConfigurationOpts_e.swThisConfiguration, null); doc.ForceRebuild3(false); } catch (Exception) { }
        }
        Log("    " + name + ": " + what);
    }
    // Level sketch at elevation y (side of the Top plane checked), left open; returns the plane.
    static Feature OpenLevelSketch(ModelDoc2 doc, Feature top, Frame fr, double y, string name)
    {
        foreach (int flip in new[] { 0, (int)swRefPlaneReferenceConstraints_e.swRefPlaneReferenceConstraint_OptionFlip })
        {
            Feature plane = LevelPlane(doc, top, y, flip, name + " plane");
            doc.ClearSelection2(true);
            SelectPlane(doc, plane);
            SketchManager sk = doc.SketchManager;
            sk.InsertSketch(true);
            if (sk.ActiveSketch != null && Math.Abs(ToSketch(sk, At(fr, 0, 0, y))[2]) < 1e-6) return plane;
            if (sk.ActiveSketch != null) { sk.InsertSketch(true); Feature e1 = Last(doc); if (e1 != null && e1.GetTypeName2() == "ProfileFeature") Delete(doc, e1); }
            if (plane != top) Delete(doc, plane);
        }
        throw new Exception("Could not make the plane at EL " + F(y, 3) + " for " + name + ".");
    }
    static double[] BoxOf(Feature f) { Body2 b = BodyOf(f); return b == null ? null : (double[])b.GetBodyBox(); }
    static bool UpRange(double[] box, int up, double lo, double hi) { return box != null && Math.Abs(box[up] - lo) < 5e-4 && Math.Abs(box[up + 3] - hi) < 5e-4; }
    // Exact lowest and highest elevation of a feature's body, from its extreme points along the stack axis. The
    // bounding box SOLIDWORKS gives is not tight (on some installs by several mm), so it is not used for checks.
    static double[] SpanAlong(ModelDoc2 doc, Feature f, Frame fr, double[] dir)
    {
        Body2 b = BodyOf(f);
        if (b == null && doc != null)
        {
            // SOLIDWORKS 2025 (some installs) hands back the sheet-metal folder feature, which owns no faces: then
            // the part's one solid body is the plate just made
            object[] bs = ((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, true) as object[];
            if (bs != null && bs.Length == 1) b = (Body2)bs[0];
        }
        if (b == null) return null;
        double[] u = Unit(dir), nu = new[] { -u[0], -u[1], -u[2] };
        return new[] { Dot(Sub(Ext(b, nu), fr.O), u), Dot(Sub(Ext(b, u), fr.O), u) };
    }
    static bool UpRangeX(ModelDoc2 doc, Feature f, Frame fr, double lo, double hi)
    {
        double[] s = SpanAlong(doc, f, fr, fr.Up);
        return s != null && Math.Abs(s[0] - lo) < 5e-4 && Math.Abs(s[1] - hi) < 5e-4;
    }
    // Flat sheet metal plate from a closed profile in a level sketch at y, t thick up or down. Falls back to a solid
    // extrusion if SOLIDWORKS will not make it in sheet metal (noted).
    static Feature SheetPlateAt(NewPartCtx c, double y, double t, bool goesUp, string name, Action<SketchManager> draw)
    {
        ModelDoc2 doc = c.Doc;
        double lo = goesUp ? y : y - t, hi = goesUp ? y + t : y;
        OpenLevelSketch(doc, c.Planes[1], c.Fr, y, name);
        SketchManager sk = doc.SketchManager;
        sk.AddToDB = true; draw(sk); sk.AddToDB = false;
        TryFullyDefine(sk);
        Feature sketch = CloseSketch(doc, name);
        string seen = "";
        foreach (bool rev in new[] { false, true })
        {
            doc.ClearSelection2(true);
            sketch.Select2(false, 0);
            Feature f = doc.FeatureManager.InsertSheetMetalBaseFlange2(t, rev, t, t, 0, rev, (int)swEndConditions_e.swEndCondBlind, (int)swEndConditions_e.swEndCondBlind,
                0, null, true, (int)swSheetMetalReliefTypes_e.swSheetMetalReliefRectangular, 0, 0, 0.5, true, false, true, true);
            if (f == null) { seen += " [no feature]"; continue; }
            if (UpRangeX(c.Doc, f, c.Fr, lo, hi)) { f.Name = name; foreach (Body2 b in BodiesOf(f)) b.Name = name; return f; }
            seen += " [wrong side]";
            Delete(doc, f);
            // a deleted sheet-metal feature can leave its sheet-metal folder features; clear them
            ClearSheetMetalLeftovers(doc);
        }
        sheetNotes.Add(name + " solid (sheet metal:" + seen + ")");
        foreach (bool dir in new[] { false, true })
        {
            doc.ClearSelection2(true);
            sketch.Select2(false, 0);
            Feature e = doc.FeatureManager.FeatureExtrusion3(true, false, dir, (int)swEndConditions_e.swEndCondBlind, 0, t, 0,
                false, false, false, false, 0, 0, false, false, false, false, false, true, true, 0, 0, false);
            if (e == null) continue;
            if (UpRangeX(c.Doc, e, c.Fr, lo, hi)) { e.Name = name; foreach (Body2 b in BodiesOf(e)) b.Name = name; return e; }
            Delete(doc, e);
        }
        throw new Exception("Could not make " + name + ".");
    }
    // Volume of the part's solid bodies, rebuilt first: on a freshly started SOLIDWORKS a new sheet-metal feature can
    // report an empty body until the part is rebuilt.
    static double PartSolidVolume(ModelDoc2 doc)
    {
        try { doc.ForceRebuild3(false); } catch (Exception) { }
        double v = 0;
        object[] bs = ((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, true) as object[];
        if (bs != null) foreach (object o in bs) v += ((double[])((Body2)o).GetMassProperties(1))[3];
        return v;
    }
    // A flat sheet-metal plate centred on the Front plane: sketched on a plane t/2 to one side, thickened back across.
    // Tries both sides and both thickness directions; returns null (after cleaning up) if none comes out centred.
    static Feature GussetOffsetSheet(NewPartCtx c, double t, Action<SketchManager> draw, ref string seen)
    {
        ModelDoc2 doc = c.Doc;
        foreach (int flip in new[] { 0, (int)swRefPlaneReferenceConstraints_e.swRefPlaneReferenceConstraint_OptionFlip })
        {
            doc.ClearSelection2(true);
            if (!SelectPlane(doc, c.Planes[0])) continue;
            doc.FeatureManager.InsertRefPlane((int)swRefPlaneReferenceConstraints_e.swRefPlaneReferenceConstraint_Distance | flip, t / 2, 0, 0, 0, 0);
            Feature pl = Last(doc);
            if (pl == null || pl.GetTypeName2() != "RefPlane") { seen += "; no offset plane"; continue; }
            pl.Name = "Gusset face plane";
            doc.ClearSelection2(true);
            pl.Select2(false, 0);
            doc.SketchManager.InsertSketch(true);
            doc.SketchManager.AddToDB = true; draw(doc.SketchManager); doc.SketchManager.AddToDB = false;
            TryFullyDefine(doc.SketchManager);
            Feature sk = CloseSketch(doc, "Gusset");
            foreach (bool rev in new[] { false, true })
            {
                doc.ClearSelection2(true);
                sk.Select2(false, 0);
                Feature g = doc.FeatureManager.InsertSheetMetalBaseFlange2(t, rev, t, t, 0, false, (int)swEndConditions_e.swEndCondBlind, (int)swEndConditions_e.swEndCondBlind,
                    0, null, true, (int)swSheetMetalReliefTypes_e.swSheetMetalReliefRectangular, 0, 0, 0.5, true, false, true, true);
                if (g == null) { seen += "; offset " + (flip == 0 ? "+" : "-") + (rev ? "r" : "") + " no feature"; continue; }
                PartSolidVolume(doc);
                double[] sp = SpanAlong(doc, g, c.Fr, c.Fr.En);
                if (sp != null && Math.Abs(sp[0] + t / 2) < 1e-4 && Math.Abs(sp[1] - t / 2) < 1e-4) return g;
                seen += "; offset " + (flip == 0 ? "+" : "-") + (rev ? "r" : "") + (sp == null ? " no body" : " " + F(sp[0] * 1000, 1) + ".." + F(sp[1] * 1000, 1) + " mm");
                Delete(doc, g); ClearSheetMetalLeftovers(doc);
            }
            Delete(doc, sk); Delete(doc, pl);
        }
        return null;
    }
    static void ClearSheetMetalLeftovers(ModelDoc2 doc)
    {
        for (int i = 0; i < 4; i++)
        {
            Feature l = Last(doc);
            if (l == null) return;
            string tn = l.GetTypeName2();
            if (tn == "SheetMetal" || tn == "FlatPattern" || tn == "FlatPatternFolder" || tn == "SMBaseFlange" || tn == "TemplateSheetMetal") Delete(doc, l);
            else return;
        }
    }
    // Rolled shell plate of one zone: sheet metal from an open circle (seam gap SeamGap at SeamAt) at the zone's ID,
    // thickness outwards; a cylinder is a base flange, a cone a lofted bend between the two ends.
    static double ZoneVolume(Zone z)
    {
        double rib = z.IdBottom / 2000.0, rit = z.IdTop / 2000.0, h = z.ElTop - z.ElBottom;
        double tn = z.T / 1000.0 * Math.Sqrt(1 + Math.Pow((rib - rit) / h, 2));
        // frustum shell = outer frustum - inner frustum (horizontal thickness tn)
        Func<double, double, double> fr = delegate (double a, double b) { return Math.PI * h / 3 * (a * a + a * b + b * b); };
        return fr(rib + tn, rit + tn) - fr(rib, rit);
    }
    static double GapAngle(Zone z) { return SeamGap / (Math.Min(z.IdBottom, z.IdTop) / 2000.0); }
    public static double ZonePlateVolume(Zone z) { return ZoneVolume(z) * (1 - GapAngle(z) / (2 * Math.PI)); }
    static void SeamArc(SketchManager sk, Frame fr, double r, double y, double gap)
    {
        double[] a = ToSketch(sk, At(fr, r, SeamAt + gap / 2, y)), b = ToSketch(sk, At(fr, r, SeamAt + 2 * Math.PI - gap / 2, y)), m = ToSketch(sk, At(fr, r, SeamAt + Math.PI, y));
        if (sk.Create3PointArc(a[0], a[1], 0, b[0], b[1], 0, m[0], m[1], 0) == null) throw new Exception("Could not draw the shell plate arc.");
    }
    static ModelDoc2 BuildShellPlate(ISldWorks sw, string template, Data d, Zone z, string name, string file, out double mass, out double volume)
    {
        NewPartCtx c = NewPart(sw, template);
        ModelDoc2 doc = c.Doc;
        double rib = z.IdBottom / 2000.0, rit = z.IdTop / 2000.0, t = z.T / 1000.0, h = z.ElTop - z.ElBottom, gap = GapAngle(z);
        double want = ZonePlateVolume(z);
        bool cyl = Math.Abs(rib - rit) < 1e-7;
        Feature made = null; string seen = "";
        if (cyl)
        {
            OpenLevelSketch(doc, c.Planes[1], c.Fr, z.ElBottom, name);
            SketchManager sk = doc.SketchManager;
            sk.AddToDB = true; SeamArc(sk, c.Fr, rib, z.ElBottom, gap); sk.AddToDB = false;
            TryFullyDefine(sk);
            Feature sketch = CloseSketch(doc, name);
            foreach (bool thick in new[] { false, true })
                foreach (bool flip in new[] { false, true })
                {
                    if (made != null) break;
                    doc.ClearSelection2(true);
                    sketch.Select2(false, 0);
                    Feature f = doc.FeatureManager.InsertSheetMetalBaseFlange2(t, thick, t, h, 0, flip, (int)swEndConditions_e.swEndCondBlind, (int)swEndConditions_e.swEndCondBlind,
                        0, null, true, (int)swSheetMetalReliefTypes_e.swSheetMetalReliefRectangular, 0, 0, 0.5, true, false, true, true);
                    if (f == null) { seen += " [no feature]"; continue; }
                    Body2 fb = BodyOf(f);
                    double v = fb == null ? 0 : ((double[])fb.GetMassProperties(1))[3];
                    if (!(v > 0)) v = PartSolidVolume(doc);
                    if (UpRangeX(c.Doc, f, c.Fr, z.ElBottom, z.ElTop) && Math.Abs(v / want - 1) < 2e-4) { made = f; break; }
                    { double[] sp = SpanAlong(c.Doc, f, c.Fr, c.Fr.Up); seen += " [" + F(v / want, 4) + (sp == null ? "" : " EL " + F(sp[0], 4) + "-" + F(sp[1], 4)) + "]"; }
                    Delete(doc, f); ClearSheetMetalLeftovers(doc);
                }
        }
        else
        {
            OpenLevelSketch(doc, c.Planes[1], c.Fr, z.ElBottom, name + " bottom");
            SketchManager sk = doc.SketchManager;
            sk.AddToDB = true; SeamArc(sk, c.Fr, rib, z.ElBottom, gap); sk.AddToDB = false;
            TryFullyDefine(sk);
            Feature s1 = CloseSketch(doc, name + " bottom");
            OpenLevelSketch(doc, c.Planes[1], c.Fr, z.ElTop, name + " top");
            sk = doc.SketchManager;
            sk.AddToDB = true; SeamArc(sk, c.Fr, rit, z.ElTop, gap); sk.AddToDB = false;
            TryFullyDefine(sk);
            Feature s2 = CloseSketch(doc, name + " top");
            foreach (int dirType in new[] { 0, 1 })
                foreach (int mark in new[] { 1, 0 })
                {
                    if (made != null) break;
                    doc.ClearSelection2(true);
                    s1.Select2(false, mark); s2.Select2(true, mark);
                    Feature f = doc.FeatureManager.InsertSheetMetalLoftedBend2(dirType, t, true, t, false, (int)swLoftedBendFacetOptions_e.swChordTolerance, 0.0005, 4, 0.1, 0.1);
                    if (f == null) { seen += " [no loft " + dirType + mark + "]"; continue; }
                    Body2 b = BodyOf(f);
                    double v = b == null ? 0 : ((double[])b.GetMassProperties(1))[3];
                    if (!(v > 0)) v = PartSolidVolume(doc);
                    if (UpRangeX(c.Doc, f, c.Fr, z.ElBottom, z.ElTop) && Math.Abs(v / want - 1) < 2e-3) { made = f; break; }
                    seen += " [" + F(v / want, 4) + "]";
                    Delete(doc, f); ClearSheetMetalLeftovers(doc);
                }
        }
        // The shop presses Flatten on every shell plate: a sheet-metal plate that does not flatten is remade as a rolled
        // plate (the zone revolved short of a full turn by the seam, then Insert Bends), which SOLIDWORKS unrolls.
        if (made != null && !Flattens(doc))
        {
            Log("  " + name + ": " + (cyl ? "base flange" : "lofted bend") + " does not flatten, remaking as a rolled plate (Insert Bends)");
            Delete(doc, made); ClearSheetMetalLeftovers(doc);
            made = null;
        }
        if (made == null)
        {
            var zr = new List<Zone> { z };
            List<double[]> pr = Profile(zr);
            Feature before = Last(doc); string beforeName = before == null ? "" : before.Name;
            Feature rv = Revolve(doc, c.Planes[0], c.Axis, name, delegate (SketchManager sk2)
            {
                var pts = new double[pr.Count][];
                for (int i = 0; i < pr.Count; i++) pts[i] = ToSketch(sk2, At(c.Fr, pr[i][0], 0, pr[i][1]));
                PolyS(sk2, pts);
            }, 2 * Math.PI - gap);
            bool spoiled;
            Body2 rb = rv == null ? null : BodyOf(rv);
            if (rb != null && TryRolledSheet(doc, rb, name, out spoiled) && Flattens(doc)) { made = rv; seen += " [rolled: ok]"; }
            else
            {
                seen += " [rolled: no]";
                // remove what this attempt added (back to the feature that was last before it)
                for (int guard = 0; guard < 20; guard++)
                {
                    Feature lf = Last(doc);
                    if (lf == null || lf.Name == beforeName) break;
                    string ln = lf.Name;
                    Delete(doc, lf);
                    Feature again = Last(doc);
                    if (again != null && again.Name == ln) break;   // could not delete: stop
                }
                ClearSheetMetalLeftovers(doc);
                rv = null;
            }
        }
        if (made == null)
        {
            // solid fallback: the zone revolved (still its own part); noted
            sheetNotes.Add(name + " solid (sheet metal:" + seen + ")");
            Log("  " + name + " sheet metal failed:" + seen);
            var zl = new List<Zone> { z };
            List<double[]> poly = Profile(zl);
            made = Revolve(doc, c.Planes[0], c.Axis, name, delegate (SketchManager sk2)
            {
                var pts = new double[poly.Count][];
                for (int i = 0; i < poly.Count; i++) pts[i] = ToSketch(sk2, At(c.Fr, poly[i][0], 0, poly[i][1]));
                PolyS(sk2, pts);
            });
        }
        made.Name = name;
        foreach (Body2 b in BodiesOf(made)) b.Name = name;
        string size = "ID " + Mm(z.IdBottom) + (cyl ? "" : " / " + Mm(z.IdTop)) + " x " + Mm(z.T) + " THK x " + Mm(h * 1000) + " HT";
        mass = FinishPart(sw, doc, d, file, "Shell plate, EL " + F(z.ElBottom, 3) + " to " + F(z.ElTop, 3) + " m (" + (cyl ? "rolled" : "cone, rolled") + ")", size, out volume);
        return doc;
    }
    static ModelDoc2 BuildFlangePart(ISldWorks sw, string template, Data d, Flange fl, string file, out double mass, out double volume)
    {
        NewPartCtx c = NewPart(sw, template);
        double[] refPt = At(c.Fr, 1, 0, 0);
        SheetPlateAt(c, fl.El, fl.T / 1000.0, true, FlangeName(fl), delegate (SketchManager sk) { Annulus(sk, fl.Od, fl.Id, fl.N, fl.Pcd, fl.Hole, SketchAngle(sk, refPt) + Math.PI / fl.N); });
        mass = FinishPart(sw, c.Doc, d, file, "Flange ring (one of a pair at EL " + F(fl.El, 3) + " m)", FlangeSize(fl), out volume);
        return c.Doc;
    }
    // Sub-assembly of fixed components. Each Inst turned about the stack axis by Rot (Ex towards En) and raised by Dz.
    static ModelDoc2 BuildSubAssembly(ISldWorks sw, string asmTpl, List<Inst> inst, string file, string desc, Data d, out double mass)
    {
        var asm = (ModelDoc2)sw.NewDocument(asmTpl, 0, 0, 0);
        if (asm == null) throw new Exception("SOLIDWORKS could not create a new assembly from " + asmTpl);
        var ad = (AssemblyDoc)asm;
        // the stack frame in assembly space: read from a sketch on the assembly's Front plane, as in the parts
        List<Feature> ap = Planes(asm);
        asm.ClearSelection2(true);
        ap[0].Select2(false, 0);
        asm.SketchManager.InsertSketch(true);
        Frame fr = ReadFrame(asm.SketchManager);
        asm.SketchManager.InsertSketch(true);
        { Feature e0 = Last(asm); if (e0 != null && e0.GetTypeName2() == "ProfileFeature") Delete(asm, e0); }
        double[] ex = Unit(fr.Ex), up = Unit(fr.Up), en = Unit(fr.En);
        var xf = new double[16 * inst.Count];
        var cs = new string[inst.Count];
        var files = new string[inst.Count];
        for (int i = 0; i < inst.Count; i++)
        {
            double co = Math.Cos(inst[i].Rot), si = Math.Sin(inst[i].Rot);
            Func<double[], double[]> rot = delegate (double[] v)
            {
                double a = Dot(v, ex), b = Dot(v, en), cc = Dot(v, up);
                double a2 = a * co - b * si, b2 = a * si + b * co;
                return new[] { a2 * ex[0] + b2 * en[0] + cc * up[0], a2 * ex[1] + b2 * en[1] + cc * up[1], a2 * ex[2] + b2 * en[2] + cc * up[2] };
            };
            double[] X = rot(new[] { 1.0, 0, 0 }), Y = rot(new[] { 0, 1.0, 0 }), Z = rot(new[] { 0, 0, 1.0 });
            var m = (MathTransform)mathUtil.ComposeTransform((MathVector)mathUtil.CreateVector(X), (MathVector)mathUtil.CreateVector(Y), (MathVector)mathUtil.CreateVector(Z),
                (MathVector)mathUtil.CreateVector(new[] { up[0] * inst[i].Dz + ex[0] * inst[i].Ta + en[0] * inst[i].Tb, up[1] * inst[i].Dz + ex[1] * inst[i].Ta + en[1] * inst[i].Tb, up[2] * inst[i].Dz + ex[2] * inst[i].Ta + en[2] * inst[i].Tb }), 1.0);
            var arr = (double[])m.ArrayData;
            for (int k = 0; k < 16; k++) xf[16 * i + k] = k < arr.Length ? arr[k] : 0;
            cs[i] = ""; files[i] = inst[i].File;
        }
        var comps = (object[])ad.AddComponents3(files, xf, cs);
        if (comps == null || comps.Length != inst.Count) throw new Exception("SOLIDWORKS could not add the parts to " + Path.GetFileName(file) + ".");
        // check the placing on the turned components: each must sit where its transform says
        for (int i = 0; i < inst.Count; i++)
        {
            var comp = (Component2)comps[i];
            var t = (double[])comp.Transform2.ArrayData;
            for (int k = 0; k < 12; k++) if (Math.Abs(t[k] - xf[16 * i + k]) > 1e-6) throw new Exception("SOLIDWORKS placed " + Path.GetFileName(inst[i].File) + " differently from what was asked.");
        }
        asm.ClearSelection2(true);
        foreach (object o in comps) ((Component2)o).Select4(true, null, false);
        ad.FixComponent();
        asm.ClearSelection2(true);
        CustomPropertyManager pp = asm.Extension.get_CustomPropertyManager("");
        Prop(pp, "Description", desc);
        Prop(pp, "Design", d.Name);
        Prop(pp, "Made by", "Stack Studio");
        asm.ForceRebuild3(false);
        asm.ShowNamedView2("", (int)swStandardViews_e.swIsometricView);
        asm.ViewZoomtofit2();
        var amp = (MassProperty)asm.Extension.CreateMassProperty();
        mass = amp == null ? 0 : amp.Mass;
        Prop(pp, "Weight", F(mass, 1) + " kg");
        int errors = 0, warnings = 0;
        if (!asm.Extension.SaveAs3(file, (int)swSaveAsVersion_e.swSaveAsCurrentVersion, (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings))
            throw new Exception("SOLIDWORKS could not save " + file + " (error code " + errors + ").");
        return asm;
    }
    static double[] Unit(double[] v) { double l = Math.Sqrt(Dot(v, v)); return new[] { v[0] / l, v[1] / l, v[2] / l }; }
    // Expected volume of a section built as parts: zone plates (seam gap left out) and its flange rings.
    public static double SectionPartsVolume(Section s)
    {
        double v = 0;
        foreach (Zone z in s.Zones) v += ZonePlateVolume(z);
        foreach (Flange fl in new[] { s.Bottom, s.Top }) if (fl != null) v += RingVolume(fl);
        return v;
    }
    // ---- Splitting a many-body part into separate parts and a sub-assembly ----
    // Used for the platforms, ladder, staircase, strakes and accessories, which are first modelled as one many-body
    // part (each body checked). Every body becomes its own part (its solid copied in, no link back); bodies that are the
    // same piece turned about the stack axis and moved (same name, same volume, matching extreme points) share one part
    // file used several times. Flat plates are turned into sheet metal where SOLIDWORKS can (flat pattern); rolled and
    // section pieces stay solid parts (structural). The many-body part is closed and removed afterwards.
    static Frame DocFrame(ModelDoc2 doc)
    {
        List<Feature> pl = Planes(doc);
        doc.ClearSelection2(true);
        pl[0].Select2(false, 0);
        doc.SketchManager.InsertSketch(true);
        Frame fr = ReadFrame(doc.SketchManager);
        doc.SketchManager.InsertSketch(true);
        Feature e0 = Last(doc); if (e0 != null && e0.GetTypeName2() == "ProfileFeature") Delete(doc, e0);
        return fr;
    }
    static double[] Ext(Body2 b, double[] dir) { double x, y, z; b.GetExtremePoint(dir[0], dir[1], dir[2], out x, out y, out z); return new[] { x, y, z }; }
    // turn a model vector about the stack axis by a (Ex towards En)
    static double[] TurnV(Frame fr, double[] v, double a)
    {
        double[] ex = Unit(fr.Ex), en = Unit(fr.En), up = Unit(fr.Up);
        double p = Dot(v, ex), q = Dot(v, en), r = Dot(v, up), c = Math.Cos(a), sn = Math.Sin(a);
        double p2 = p * c - q * sn, q2 = p * sn + q * c;
        return new[] { p2 * ex[0] + q2 * en[0] + r * up[0], p2 * ex[1] + q2 * en[1] + r * up[1], p2 * ex[2] + q2 * en[2] + r * up[2] };
    }
    static double[] TurnP(Frame fr, double[] pt, double a) { double[] v = TurnV(fr, Sub(pt, fr.O), a); return new[] { fr.O[0] + v[0], fr.O[1] + v[1], fr.O[2] + v[2] }; }
    // Bought-out and machined pieces stay solid however plate-like they look: fasteners, pipe fittings, rods, lamps
    static readonly System.Text.RegularExpressions.Regex SolidNames = new System.Text.RegularExpressions.Regex(
        @"\b(bolt|nut|washer|plug|socket|nipple|pipe|rod|spike|handle|lamp|dome|insulator)\b", System.Text.RegularExpressions.RegexOptions.IgnoreCase);
    static bool TryMakeSheet(ModelDoc2 doc, Body2 b, string name, out bool spoiled)
    {
        spoiled = false;
        if (SolidNames.IsMatch(name)) { Log("    " + name + ": bought-out / machined piece, kept solid"); return false; }
        // a flat plate: the largest face is planar and volume / area is a plate thickness
        Face2 big = null; double area = 0;
        foreach (object o in (object[])b.GetFaces()) { var f = (Face2)o; double a = f.GetArea(); if (a > area) { area = a; big = f; } }
        // a piece with sizeable curved faces is not a flat plate: a rolled or bent flat (toe flat, cage hoop, canopy cone)
        double curved = 0;
        foreach (object o in (object[])b.GetFaces()) { var f = (Face2)o; if (!((Surface)f.GetSurface()).IsPlane()) curved += f.GetArea(); }
        if (big == null || !((Surface)big.GetSurface()).IsPlane() || curved > 0.05 * area)
        {
            Log("  " + name + ": not a flat plate (largest face " + (big != null && ((Surface)big.GetSurface()).IsPlane() ? "flat" : "curved") + ", curved faces " + F(curved / Math.Max(area, 1e-9) * 100, 1) + " % of it)");
            return TryRolledSheet(doc, b, name, out spoiled);
        }
        double[] n0 = (double[])((Surface)big.GetSurface()).PlaneParams;
        bool twin = false;
        foreach (object o in (object[])b.GetFaces())
        {
            var f = (Face2)o; if (f == big) continue;
            var sf = (Surface)f.GetSurface(); if (!sf.IsPlane()) continue;
            double[] n1 = (double[])sf.PlaneParams;
            if (n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2] > -0.9999) continue;
            if (Math.Abs(f.GetArea() / area - 1) < 0.01) { twin = true; break; }
        }
        if (!twin) { Log("  " + name + ": no matching opposite face, kept solid"); return false; }   // a section (channel, angle, pipe): stays a solid structural part
        double t = ((double[])b.GetMassProperties(1))[3] / area;
        if (t > 0.04 || t < 0.0015) return false;
        Log("  " + name + ": flat plate " + F(t * 1000, 2) + " mm, trying sheet metal");
        t = Math.Round(t * 2000) / 2000;   // nearest 0.5 mm
        try
        {
            doc.ClearSelection2(true);
            ((Entity)big).Select4(false, null);
            double v0 = ((double[])b.GetMassProperties(1))[3];
            bool ok = doc.FeatureManager.InsertConvertToSheetMetal2(t, false, false, t, 0.0001, (int)swSheetMetalReliefTypes_e.swSheetMetalReliefRectangular, 0.5, 0, 0.5, false);
            doc.ClearSelection2(true);
            if (!ok) { Log("  " + name + ": sheet metal refused, kept solid"); return false; }
            doc.ForceRebuild3(false);
            double v1 = 0;
            foreach (object o in (object[])((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, false)) v1 += ((double[])((Body2)o).GetMassProperties(1))[3];
            if (Math.Abs(v1 / v0 - 1) > 1e-4)
            {
                // the conversion changed the piece: take it back off, the part stays solid
                // the conversion changed the piece: this part is thrown away and made again, solid (undo is not reliable here)
                Log("  " + name + ": sheet metal changed the volume (" + F(v0 * 1e6, 1) + " to " + F(v1 * 1e6, 1) + " cm3), made solid instead");
                spoiled = true;
                return false;
            }
            Log("  " + name + ": sheet metal, " + F(t * 1000, 1) + " mm");
            return true;
        }
        catch (Exception ex) { Log("  " + name + ": sheet metal failed (" + ex.Message + ")"); return false; }
    }
    // A rolled or bent flat of even thickness (toe flat ring with its seam, U-shaped cage hoop, canopy cone): sheet metal
    // by Insert Bends, which keeps the shape and finds its bends, fixed on its largest flat face or else a straight edge.
    // Pipes, rods and rolled sections (channel rings) are left as solid structural parts.
    // A rolled or bent flat (toe flat, cage hoop, rings of flat bar): sketch one side of its end face (lines and arcs
    // copied from the edges), base flange to the strip's height and thickness, then the copied body is removed.
    static bool TryStripFlange(ModelDoc2 doc, Body2 b, string name, double t, double[] cyl, double v0)
    {
        double[] ax = Unit(new[] { cyl[3], cyl[4], cyl[5] });
        Face2 top = null; double best = double.MinValue;
        foreach (object o in (object[])b.GetFaces())
        {
            var f = (Face2)o; var sf = (Surface)f.GetSurface();
            if (!sf.IsPlane()) continue;
            var pp = (double[])sf.PlaneParams;
            if (Math.Abs(Math.Abs(pp[0] * ax[0] + pp[1] * ax[1] + pp[2] * ax[2]) - 1) > 1e-6) continue;
            double h = pp[3] * ax[0] + pp[4] * ax[1] + pp[5] * ax[2];
            if (h > best) { best = h; top = f; }
        }
        if (top == null) { Log("  " + name + ": strip: no end face across the axis"); return false; }
        double depth = SpreadAlong(b, ax);
        // the outer loop of the end face: two long sides joined by the short ends (the seam or the bar's ends)
        object[] loops = (object[])top.GetLoops();
        Loop2 outer = null;
        foreach (object lo in loops) if (((Loop2)lo).IsOuter()) outer = (Loop2)lo;
        if (outer == null) { Log("  " + name + ": strip: no outer loop"); return false; }
        var es = new List<Edge>();
        foreach (object eo in (object[])outer.GetEdges()) es.Add((Edge)eo);
        Func<Edge, double> len = delegate (Edge e) { var cv = (Curve)e.GetCurve(); var cp = (CurveParamData)e.GetCurveParams3(); return cv.GetLength3(cp.UMinValue, cp.UMaxValue); };
        int n = es.Count, s0 = -1;
        for (int i = 0; i < n; i++) if (len(es[i]) < 1.5 * t) { s0 = i; break; }
        if (s0 < 0) { Log("  " + name + ": strip: no short end edge (" + n + " edges)"); return false; }
        var chain = new List<Edge>();
        for (int k = 1; k < n; k++) { Edge e = es[(s0 + k) % n]; if (len(e) < 1.5 * t) break; chain.Add(e); }
        if (chain.Count == 0) { Log("  " + name + ": strip: empty side"); return false; }
        string lastName = Last(doc) == null ? "" : Last(doc).Name;
        Action undo = delegate
        {
            for (int g = 0; g < 10; g++) { Feature lf = Last(doc); if (lf == null || lf.Name == lastName) break; string ln = lf.Name; Delete(doc, lf); Feature a2 = Last(doc); if (a2 != null && a2.Name == ln) break; }
            ClearSheetMetalLeftovers(doc);
        };
        doc.ClearSelection2(true);
        if (!((Entity)top).Select4(false, null)) { Log("  " + name + ": strip: could not select the end face"); return false; }
        // a plane on the end face (a sketch straight on an imported body's face is refused in a hidden part)
        var rp = doc.FeatureManager.InsertRefPlane((int)swRefPlaneReferenceConstraints_e.swRefPlaneReferenceConstraint_Coincident, 0, 0, 0, 0, 0) as Feature;
        if (rp == null) { Feature lf = Last(doc); if (lf != null && lf.GetTypeName2() == "RefPlane" && lf.Name != lastName) rp = lf; }
        doc.ClearSelection2(true);
        if (rp == null || !rp.Select2(false, 0)) { Log("  " + name + ": strip: no plane on the end face"); undo(); return false; }
        SketchManager sk = doc.SketchManager;
        sk.InsertSketch(true);
        if (sk.ActiveSketch == null) { Log("  " + name + ": strip: no sketch on the end face"); undo(); return false; }
        sk.AddToDB = true;
        foreach (Edge e in chain)
        {
            var cv = (Curve)e.GetCurve(); var cp = (CurveParamData)e.GetCurveParams3();
            var a = (double[])e.Evaluate2(cp.UMinValue, 0); var z = (double[])e.Evaluate2(cp.UMaxValue, 0); var m = (double[])e.Evaluate2((cp.UMinValue + cp.UMaxValue) / 2, 0);
            double[] pa = ToSketch(sk, new[] { a[0], a[1], a[2] }), pz = ToSketch(sk, new[] { z[0], z[1], z[2] }), pm = ToSketch(sk, new[] { m[0], m[1], m[2] });
            if (cv.IsLine()) sk.CreateLine(pa[0], pa[1], 0, pz[0], pz[1], 0);
            else sk.Create3PointArc(pa[0], pa[1], 0, pz[0], pz[1], 0, pm[0], pm[1], 0);
        }
        sk.AddToDB = false;
        sk.InsertSketch(true);
        Feature sketch = Last(doc);
        foreach (bool flipT in new[] { false, true })
            foreach (bool flipD in new[] { true, false })
            {
                doc.ClearSelection2(true);
                sketch.Select2(false, 0);
                Feature fl = doc.FeatureManager.InsertSheetMetalBaseFlange2(t, flipT, t, depth, 0, flipD, (int)swEndConditions_e.swEndCondBlind, (int)swEndConditions_e.swEndCondBlind,
                    0, null, true, (int)swSheetMetalReliefTypes_e.swSheetMetalReliefRectangular, 0, 0, 0.5, true, false, true, true);
                if (fl == null) continue;
                Body2 nb = BodyOf(fl);
                double v = nb == null ? 0 : ((double[])nb.GetMassProperties(1))[3];
                double[] c0 = BodyCentre(b), c1 = nb == null ? null : BodyCentre(nb);
                bool same = c1 != null && Math.Abs(v / v0 - 1) < 1e-4 && Math.Sqrt(Sq(c0[0] - c1[0]) + Sq(c0[1] - c1[1]) + Sq(c0[2] - c1[2])) < 0.0005;
                if (same)
                {
                    // remove the copied body: the flange is the part now
                    doc.ClearSelection2(true);
                    var sd = (SelectData)((SelectionMgr)doc.SelectionManager).CreateSelectData();
                    if (b.Select2(false, sd) && doc.FeatureManager.InsertDeleteBody2(false) != null && Flattens(doc))
                    {
                        doc.ClearSelection2(true);
                        Log("  " + name + ": sheet metal base flange (Flat-Pattern), " + F(t * 1000, 1) + " mm");
                        return true;
                    }
                    break;
                }
                Delete(doc, fl); ClearSheetMetalLeftovers(doc);
            }
        undo();
        Log("  " + name + ": base flange did not match the piece");
        return false;
    }
    static double[] BodyCentre(Body2 b) { var mp = (double[])b.GetMassProperties(1); return new[] { mp[0], mp[1], mp[2] }; }
    static bool TryRolledSheet(ModelDoc2 doc, Body2 b, string name, out bool spoiled)
    {
        spoiled = false;
        double v0 = ((double[])b.GetMassProperties(1))[3], atot = 0, tcyl = 0;
        var cyls = new List<double[]>();
        bool cone = false;
        Face2 bigPlane = null; double bigPlaneA = 0;
        foreach (object o in (object[])b.GetFaces())
        {
            var f = (Face2)o; var sf = (Surface)f.GetSurface(); double a = f.GetArea(); atot += a;
            if (sf.IsPlane()) { if (a > bigPlaneA) { bigPlaneA = a; bigPlane = f; } }
            else if (sf.IsCylinder())
            {
                double[] cp = (double[])sf.CylinderParams;   // origin, axis, radius
                // a cylinder longer than its diameter is a pipe or rod, not a rolled flat
                double ext = 0;
                try { double[] bx = (double[])f.GetBox(); ext = Math.Abs((bx[3] - bx[0]) * cp[3] + (bx[4] - bx[1]) * cp[4] + (bx[5] - bx[2]) * cp[5]); } catch (Exception) { }
                if (ext > 2 * cp[6]) return false;
                foreach (double[] q in cyls)
                    if (Math.Abs(Math.Abs(q[3] * cp[3] + q[4] * cp[4] + q[5] * cp[5]) - 1) < 1e-6 && Math.Abs(q[6] - cp[6]) > 1e-5)
                        { double dr = Math.Abs(q[6] - cp[6]); if (tcyl == 0 || dr < tcyl) tcyl = dr; }
                cyls.Add(cp);
            }
            else if (sf.IsCone()) cone = true;
        }
        if (cyls.Count == 0 && !cone) return false;
        if (cone) tcyl = 0;   // a rolled cone: its cylindrical faces are only the thin edges at the rim and apex hole
        double tEst = 2 * v0 / atot;
        if (tEst > 0.04 || tEst < 0.0015) { Log("  " + name + ": not thin (" + F(tEst * 1000, 1) + " mm), kept solid"); return false; }
        if (tcyl > 0)
        {
            // even thickness: volume ~ thickness x half the surface (less the edges); a channel or angle ring is well over
            double ratio = 2 * v0 / (tcyl * atot);
            if (ratio > 1.02 || ratio < 0.7) { Log("  " + name + ": uneven thickness (" + F(ratio, 2) + "), kept solid"); return false; }
        }
        double t = tcyl > 0 ? tcyl : tEst;
        Log("  " + name + ": rolled/bent flat " + F(t * 1000, 2) + " mm, trying sheet metal");
        // first choice: a real sheet-metal base flange drawn on the strip's end face (it has a Flat-Pattern, so the
        // shop's Flatten works); Insert Bends below is the fallback (no Flat-Pattern feature)
        if (!cone && cyls.Count > 0)
        {
            try { if (TryStripFlange(doc, b, name, t, cyls[0], v0)) return true; }
            catch (Exception ex) { Log("  " + name + ": base flange attempt failed (" + ex.Message + ")"); }
        }
        try
        {
            doc.ClearSelection2(true);
            bool sel = false;
            if (bigPlane != null && bigPlaneA > 0.1 * atot) sel = ((Entity)bigPlane).Select4(false, null);
            if (!sel)
            {
                Edge best = null; double bestL = 0;
                foreach (object o in (object[])b.GetEdges())
                {
                    var e = (Edge)o; var cv = (Curve)e.GetCurve();
                    if (cv == null || !cv.IsLine()) continue;
                    double L = 0;
                    try { var cp2 = (CurveParamData)e.GetCurveParams3(); L = cv.GetLength3(cp2.UMinValue, cp2.UMaxValue); } catch (Exception) { }
                    if (L > bestL) { bestL = L; best = e; }
                }
                if (best != null) sel = ((Entity)best).Select4(false, null);
            }
            if (!sel) { Log("  " + name + ": nothing to fix the bends on, kept solid"); return false; }
            bool ok = ((PartDoc)doc).InsertBends2(t, "", 0.5, -1, true, 0.5, false);
            doc.ClearSelection2(true);
            if (!ok) { Log("  " + name + ": Insert Bends refused, kept solid"); spoiled = PartSolidVolume(doc) <= 0 || Math.Abs(PartSolidVolume(doc) / v0 - 1) > 1e-4; return false; }
            double v1 = PartSolidVolume(doc);
            if (Math.Abs(v1 / v0 - 1) > 1e-4)
            {
                Log("  " + name + ": sheet metal changed the volume (" + F(v0 * 1e6, 1) + " to " + F(v1 * 1e6, 1) + " cm3), made solid instead");
                spoiled = true;
                return false;
            }
            Log("  " + name + ": sheet metal (rolled/bent), " + F(t * 1000, 1) + " mm");
            return true;
        }
        catch (Exception ex) { Log("  " + name + ": rolled sheet metal failed (" + ex.Message + ")"); spoiled = true; return false; }
    }
    // Every so often during a long run: let .NET release the SOLIDWORKS objects it holds (each one keeps memory alive in
    // SOLIDWORKS) and let SOLIDWORKS process its own messages for a moment. Long runs without this are when it froze.
    // A template of this kind (prtdot, asmdot, drwdot) when SOLIDWORKS has no default set, as after a fresh install:
    // its template folders, then the standard ones it installs. Veda templates are skipped (they are made from these).
    public static string FindTemplate(ISldWorks sw, string ext)
    {
        var dirs = new List<string>();
        try { dirs.AddRange((sw.GetUserPreferenceStringValue((int)swUserPreferenceStringValue_e.swFileLocationsDocumentTemplates) ?? "").Split(';')); } catch (Exception) { }
        string pd = System.Environment.GetFolderPath(System.Environment.SpecialFolder.CommonApplicationData);
        try { foreach (string v in Directory.GetDirectories(Path.Combine(pd, "SOLIDWORKS"), "SOLIDWORKS 20*")) dirs.Add(Path.Combine(v, "templates")); } catch (Exception) { }
        try
        {
            string exe = Path.GetDirectoryName(sw.GetExecutablePath());
            dirs.Add(Path.Combine(exe, "lang", "english", "Tutorial"));
            dirs.Add(Path.Combine(exe, "data", "templates"));
        }
        catch (Exception) { }
        foreach (string d0 in dirs)
        {
            string d = (d0 ?? "").Trim();
            if (d == "" || !Directory.Exists(d)) continue;
            foreach (string f in Directory.GetFiles(d, "*." + ext))
                if (!Path.GetFileName(f).StartsWith("Veda ", StringComparison.OrdinalIgnoreCase)) return f;
        }
        return null;
    }
    static int breaths;
    static void Breathe(ISldWorks sw)
    {
        breaths++;
        try
        {
            GC.Collect();
            GC.WaitForPendingFinalizers();
            GC.Collect();
            sw.CommandInProgress = false;
            System.Threading.Thread.Sleep(200);
            sw.CommandInProgress = true;
        }
        catch (Exception) { }
    }
    static List<Inst> SplitBodies(ISldWorks sw, string template, Data d, ModelDoc2 multi, string multiFile, string dir, string prefix, Dictionary<string, string[]> info, List<ModelDoc2> docs)
    {
        Log("Splitting " + Path.GetFileName(multiFile));
        sw.DocumentVisible(false, (int)swDocumentTypes_e.swDocPART);
        try { return SplitBodiesHidden(sw, template, d, multi, multiFile, dir, prefix, info, docs); }
        finally { sw.DocumentVisible(true, (int)swDocumentTypes_e.swDocPART); }
    }
    static List<Inst> SplitBodiesHidden(ISldWorks sw, string template, Data d, ModelDoc2 multi, string multiFile, string dir, string prefix, Dictionary<string, string[]> info, List<ModelDoc2> docs)
    {
        Frame fr = DocFrame(multi);
        var bodies = new List<Body2>();
        foreach (object o in (object[])((PartDoc)multi).GetBodies2((int)swBodyType_e.swSolidBody, false)) bodies.Add((Body2)o);
        var masters = new List<object[]>();   // body, file, key
        var inst = new List<Inst>();
        double[] probe = Unit(new[] { 0.37, 0.61, 0.70 }), probe2 = Unit(new[] { -0.52, 0.18, 0.83 });
        foreach (Body2 b in bodies)
        {
            string key = b.Name; if (bodyAlias.ContainsKey(key)) key = bodyAlias[key]; int h = key.IndexOf('#'); if (h > 0) key = key.Substring(0, h);
            key = System.Text.RegularExpressions.Regex.Replace(key.Trim(), @"\s\d+$", "");
            if (key == "") key = "Piece";
            double[] mp = (double[])b.GetMassProperties(1);
            double[] c = new[] { mp[0], mp[1], mp[2] };
            Inst found = null;
            foreach (object[] m in masters)
            {
                if ((string)m[2] != key) continue;
                var b0 = (Body2)m[0];
                double[] m0 = (double[])b0.GetMassProperties(1);
                if (Math.Abs(m0[3] / mp[3] - 1) > 1e-6) continue;
                // the same piece moved straight (stiles, cage verticals, rungs) or turned about the axis (platform pieces, steps)
                foreach (double a in new[] { 0.0, PlanAngle(fr, c) - PlanAngle(fr, new[] { m0[0], m0[1], m0[2] }) })
                {
                    bool ok = true;
                    double[] tr = null;
                    foreach (double[] dv in new[] { probe, probe2 })
                    {
                        double[] p0 = TurnP(fr, Ext(b0, TurnV(fr, dv, -a)), a), p1 = Ext(b, dv);
                        double[] dd = Sub(p1, p0);
                        if (tr == null) tr = dd;
                        else if (Math.Sqrt(Dot(Sub(dd, tr), Sub(dd, tr))) > 5e-4) ok = false;
                    }
                    double[] c0t = TurnP(fr, new[] { m0[0], m0[1], m0[2] }, a), dc = Sub(c, c0t);
                    if (!ok || Math.Sqrt(Dot(Sub(dc, tr), Sub(dc, tr))) > 5e-4) continue;
                    found = new Inst((string)m[1], a, Dot(dc, Unit(fr.Up)));
                    found.Ta = Dot(dc, Unit(fr.Ex)); found.Tb = Dot(dc, Unit(fr.En));
                    break;
                }
                if (found != null) break;
            }
            if (found != null) { inst.Add(found); continue; }
            Log(" body " + b.Name + " (" + F(mp[3] * 1e6, 1) + " cm3): new part");
            // a new part from this body
            if (masters.Count > 0 && masters.Count % 12 == 0) Breathe(sw);
            int same = 0;
            foreach (object[] m in masters) if ((string)m[2] == key) same++;
            string label = same == 0 ? key : key + " " + (same + 1);
            string file = Path.Combine(dir, prefix + " - " + label + ".SLDPRT");
            NewPartCtx pc = null;
            bool sheet = false;
            for (int attempt = 0; attempt < 2; attempt++)
            {
                pc = NewPart(sw, template, fr);
                var copy = (Body2)b.Copy();
                Feature imp = ((PartDoc)pc.Doc).CreateFeatureFromBody3(copy, false, 0) as Feature;
                if (imp == null) throw new Exception("SOLIDWORKS could not copy " + label + " into its own part.");
                imp.Name = label;
                foreach (Body2 nb in BodiesOf(imp)) nb.Name = label;
                if (attempt == 1) break;   // second go: solid, no sheet metal
                bool spoiled = false;
                foreach (Body2 nb in BodiesOf(imp)) sheet = TryMakeSheet(pc.Doc, nb, label, out spoiled);
                if (!spoiled) break;
                try { sw.CloseDoc(pc.Doc.GetTitle()); } catch (Exception) { }
                sheet = false;
            }
            string desc = info != null && info.ContainsKey(key) ? info[key][0] : key;
            string size = info != null && info.ContainsKey(key) ? info[key][1] : "";
            // a straight structural member (angle, channel, pipe, flat) whose size does not give its length: the cut
            // length, from its longest straight edge, so the BOM and cut list read e.g. "ISA 75 x 75 x 5, L = 412"
            bool flatBar = size.StartsWith("ISF", StringComparison.OrdinalIgnoreCase);
            if ((!sheet || flatBar) && size.IndexOf(" LG", StringComparison.OrdinalIgnoreCase) < 0 && desc.IndexOf("rolled", StringComparison.OrdinalIgnoreCase) < 0
                && desc.IndexOf("wound", StringComparison.OrdinalIgnoreCase) < 0 && size.IndexOf("wound", StringComparison.OrdinalIgnoreCase) < 0)
            {
                double lmax = LongestStraightEdge(b);
                if (lmax > 0.05) size = (size == "" ? "" : size.Replace(" (length varies with the shell)", "") + ", ") + "L = " + Mm(Math.Round(lmax * 1000));
            }
            double vol;
            FinishPart(sw, pc.Doc, d, file, desc, size, out vol);
            if (Math.Abs(vol / mp[3] - 1) > 1e-4) throw new Exception(label + " changed volume when copied into its own part (" + F(vol * 1e6, 1) + " against " + F(mp[3] * 1e6, 1) + " cm3).");
            Log("  saved " + Path.GetFileName(file) + "  [" + desc + (size == "" ? "" : " | " + size) + "]");
            // closed at once: the sub-assembly opens it again, and dozens of open parts strain SOLIDWORKS
            try { sw.CloseDoc(pc.Doc.GetTitle()); } catch (Exception) { }
            masters.Add(new object[] { b, file, key });
            inst.Add(new Inst(file, 0, 0));
        }
        return inst;
    }
    // Builds the many-body part with `build`, splits it into parts and a sub-assembly at `asmFile`; returns the sub-assembly mass.
    static double AsSubAssembly(ISldWorks sw, string partTpl, string asmTpl, Data d, string multiFile, string asmFile, string desc, string prefix,
        Dictionary<string, string[]> info, List<ModelDoc2> docs, ModelDoc2 multi)
    {
        List<Inst> inst = SplitBodies(sw, partTpl, d, multi, multiFile, Path.GetDirectoryName(asmFile), prefix, info, docs);
        inst.AddRange(extraInst); extraInst.Clear();
        if (subRot != 0) { foreach (Inst q in inst) q.Rot += subRot; subRot = 0; }
        double mass;
        Log(" " + inst.Count + " components; building " + Path.GetFileName(asmFile));
        docs.Add(BuildSubAssembly(sw, asmTpl, inst, asmFile, desc, d, out mass));
        Log(" saved " + Path.GetFileName(asmFile) + ", " + F(mass, 2) + " kg");
        // only now, with the sub-assembly saved, is the many-body part closed and removed
        try { sw.CloseDoc(multi.GetTitle()); } catch (Exception) { }
        try { File.Delete(multiFile); } catch (Exception) { }
        return mass;
    }

    // ---- base as parts: base plate, top plate, one gusset, one foundation bolt, one anchor plate (each used N times) ----
    static double BoltA0(Frame fr, SketchManager sk, BaseChair b) { return SketchAngle(sk, At(fr, 1.0, 0, 0)) + Math.PI / b.BoltN; }
    // ---- bolts, nuts and washers that look like the real thing ----
    static double baseExtraVol;
    // coarse pitch (IS 4218 / ISO 261) and nut and washer sizes (IS 1364-3 / ISO 4032 nut, IS 2016 / ISO 7089 washer):
    // across flats, nut height, washer OD, washer thickness (mm)
    static double CoarsePitch(double d)
    {
        double[][] t = { new[] { 12, 1.75 }, new[] { 16, 2.0 }, new[] { 20, 2.5 }, new[] { 24, 3.0 }, new[] { 27, 3.0 }, new[] { 30, 3.5 }, new[] { 33, 3.5 }, new[] { 36, 4.0 }, new[] { 42, 4.5 }, new[] { 48, 5.0 }, new[] { 56, 5.5 }, new[] { 64, 6.0 } };
        foreach (double[] r in t) if (d <= r[0] + 0.5) return r[1];
        return 6.0;
    }
    static double[] NutDims(double d)
    {
        double[][] t = {
            new double[] { 12, 18, 10.8, 24, 2.5 }, new double[] { 16, 24, 14.8, 30, 3 }, new double[] { 20, 30, 18, 37, 3 }, new double[] { 24, 36, 21.5, 44, 4 },
            new double[] { 27, 41, 23.8, 50, 4 }, new double[] { 30, 46, 25.6, 56, 4 }, new double[] { 33, 50, 28.7, 60, 5 }, new double[] { 36, 55, 31, 66, 5 },
            new double[] { 42, 65, 34, 78, 8 }, new double[] { 48, 75, 38, 92, 8 }, new double[] { 56, 85, 45, 105, 10 }, new double[] { 64, 95, 51, 115, 10 } };
        foreach (double[] r in t) if (d <= r[0] + 0.5) return new[] { r[1], r[2], r[3], r[4] };
        return new[] { 1.5 * d, 0.8 * d, 1.8 * d, 0.16 * d };
    }
    // Chamfered tip and a cosmetic thread of the given length down from the top end of a vertical bolt (the part's only body).
    static void BoltThread(NewPartCtx c, double dMm, double zTop, double threadLen)
    {
        ModelDoc2 doc = c.Doc;
        try
        {
            object[] bs = ((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, true) as object[];
            if (bs == null || bs.Length != 1) return;
            var body = (Body2)bs[0];
            Edge top = null;
            foreach (object o in (object[])body.GetEdges())
            {
                var e = (Edge)o; var cv = (Curve)e.GetCurve();
                if (cv == null || !cv.IsCircle()) continue;
                double[] cp = (double[])cv.CircleParams;   // centre, axis, radius
                double el = Dot(Sub(new[] { cp[0], cp[1], cp[2] }, c.Fr.O), Unit(c.Fr.Up));
                if (Math.Abs(el - zTop) < 1e-5) { top = e; break; }
            }
            if (top == null) { Log("  bolt thread: top edge not found"); return; }
            // 45 degree chamfer of 0.6 x pitch on the tip
            double ch = 0.6 * CoarsePitch(dMm) / 1000.0;
            doc.ClearSelection2(true);
            ((Entity)top).Select4(false, null);
            doc.FeatureManager.InsertFeatureChamfer(4, (int)swChamferType_e.swChamferAngleDistance, ch, Math.PI / 4, 0, 0, 0, 0);
            doc.ClearSelection2(true);
            // after the chamfer the outer circle at the top is the chamfer's lower edge: the thread starts there
            bs = ((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, true) as object[];
            body = (Body2)bs[0];
            Edge start = null; double best = 0;
            foreach (object o in (object[])body.GetEdges())
            {
                var e = (Edge)o; var cv = (Curve)e.GetCurve();
                if (cv == null || !cv.IsCircle()) continue;
                double[] cp = (double[])cv.CircleParams;
                double el = Dot(Sub(new[] { cp[0], cp[1], cp[2] }, c.Fr.O), Unit(c.Fr.Up));
                if (Math.Abs(cp[6] - dMm / 2000.0) < 1e-6 && el > best) { best = el; start = e; }
            }
            if (start == null) { Log("  bolt thread: thread edge not found"); return; }
            ((Entity)start).Select4(false, null);
            double minor = (dMm - 1.0825 * CoarsePitch(dMm)) / 1000.0;
            doc.FeatureManager.InsertCosmeticThread2((short)swCosmeticThreadType_e.swApplyCosmeticThread_Blind, minor, threadLen, "M" + Mm(dMm));
            doc.ClearSelection2(true);
        }
        catch (Exception ex) { Log("  bolt thread: " + ex.Message); }
    }
    // Hex nut at the first bolt position, bottom face at elevation z: hexagon with the bolt hole, its corners turned off
    // at 30 degrees top and bottom as on a real nut.
    static void HexNut(NewPartCtx c, BaseChair b, double[] nd, double z) { HexAt(c, b.Pcd, b.BoltD, b.BoltN, nd[0], nd[1], z, true, "Hex nut"); }
    // Hexagon (a nut, with its hole, or a bolt head) at the first of n holes on a PCD (mm), height hMm from elevation z,
    // across flats afMm, corners turned off at 30 degrees top and bottom.
    static void HexAt(NewPartCtx c, double pcdMm, double dMm, int n, double afMm, double hMm, double z, bool hole, string name)
    {
        double af = afMm / 1000.0, m = hMm / 1000.0, ac = af / Math.Cos(Math.PI / 6), rp = pcdMm / 2000.0;
        double[] refPt = At(c.Fr, 1, 0, 0);
        ExtrudeAt(c.Doc, c.Planes[1], z, m, true, name, delegate (SketchManager s2)
        {
            double a0 = SketchAngle(s2, refPt) + Math.PI / n;
            var pts = new double[6][];
            for (int k = 0; k < 6; k++) { double a = Math.PI / 6 + k * Math.PI / 3; pts[k] = new[] { rp + ac / 2 * Math.Cos(a), ac / 2 * Math.Sin(a) }; }
            Rotated(s2, a0, pts);
            if (hole) s2.CreateCircleByRadius(rp * Math.Cos(a0), rp * Math.Sin(a0), 0, dMm / 2000.0);
        }, c.Up);
        try
        {
            ModelDoc2 doc = c.Doc;
            double[] mp = (double[])BodyOfDoc(doc).GetMassProperties(1);
            double th = PlanAngle(c.Fr, new[] { mp[0], mp[1], mp[2] });   // the bolt's angle in the model
            OpenAxialSketch(doc, c.Planes[0], c.Axis, c.Fr, th, "Nut chamfer");
            SketchManager sk = doc.SketchManager;
            sk.AddToDB = true;
            Func<double, double, double[]> P = delegate (double r, double y) { return ToSketch(sk, At(c.Fr, r, th, y)); };
            double r0 = 0.475 * af, r1 = ac / 2 + 0.001, h = (r1 - r0) * Math.Tan(Math.PI / 6);
            double[] cl0 = P(rp, z - 0.01), cl1 = P(rp, z + m + 0.01);
            sk.CreateCenterLine(cl0[0], cl0[1], 0, cl1[0], cl1[1], 0);
            // a nut is chamfered both ends; a bolt head only on its outer (lower) end, its bearing face sits on the washer
            if (hole) PolyS(sk, new[] { P(rp + r0, z + m), P(rp + r1, z + m), P(rp + r1, z + m - h) });
            PolyS(sk, new[] { P(rp + r0, z), P(rp + r1, z + h), P(rp + r1, z) });
            sk.AddToDB = false;
            Feature csk = CloseSketch(doc, "Nut chamfer");
            doc.ClearSelection2(true);
            csk.Select2(false, 0);
            Feature cut = doc.FeatureManager.FeatureRevolve2(true, true, false, true, false, false,
                (int)swEndConditions_e.swEndCondBlind, (int)swEndConditions_e.swEndCondBlind, 2 * Math.PI, 0,
                false, false, 0, 0, 0, 0, 0, true, true, true);
            if (cut == null) Log("  " + name + ": chamfer not made");
            else cut.Name = "Nut chamfer";
        }
        catch (Exception ex) { Log("  nut chamfer: " + ex.Message); }
    }
    static void WasherAt(NewPartCtx c, double pcdMm, double dMm, int n, double odMm, double tMm, double z)
    {
        double[] refPt = At(c.Fr, 1, 0, 0), rp = { pcdMm / 2000.0 };
        ExtrudeAt(c.Doc, c.Planes[1], z, tMm / 1000.0, true, "Washer", delegate (SketchManager s2)
        {
            double a0 = SketchAngle(s2, refPt) + Math.PI / n;
            s2.CreateCircleByRadius(rp[0] * Math.Cos(a0), rp[0] * Math.Sin(a0), 0, odMm / 2000.0);
            s2.CreateCircleByRadius(rp[0] * Math.Cos(a0), rp[0] * Math.Sin(a0), 0, (dMm + (dMm >= 24 ? 2 : 1)) / 2000.0);
        }, c.Up);
    }
    // Bolts, washers and nuts of a flange joint (the joint face at fl.El; the two rings fl.T each side): hex head
    // underneath (IS 1364-1 head, height 0.625 d), a washer under the head and under the nut, the nut on top and two
    // pitches of thread standing proud. Each is its own part at the first hole; instances at every hole.
    // Returns the instances and their total volume.
    // Flange bolts, washers and nuts of the same size are one part file for the whole chimney (one parts-list row
    // with the total quantity): the first joint builds it at that joint's PCD and level; the other joints place the
    // same file, turned to their holes and moved out to their PCD and up to their level.
    class FastenerRef { public string File; public double Rp0, Z0, Phi0, Vol; }
    static Dictionary<string, FastenerRef> fastenerCache = new Dictionary<string, FastenerRef>();
    // Angle of the part's single piece (at the first hole) about the stack axis, measured from Ex towards En.
    static double PieceAngle(ModelDoc2 doc, Frame fr)
    {
        Body2 b = BodyOfDoc(doc);
        var bx = b == null ? null : b.GetBodyBox() as double[];
        if (bx == null || bx.Length < 6) return double.NaN;
        double[] c = Sub(new[] { (bx[0] + bx[3]) / 2, (bx[1] + bx[4]) / 2, (bx[2] + bx[5]) / 2 }, fr.O);
        return Math.Atan2(Dot(c, Unit(fr.En)), Dot(c, Unit(fr.Ex)));
    }
    // n instances of a cached fastener for a joint of n holes on PCD pcdMm, its reference level moved to z
    static void PlaceFastener(List<Inst> inst, FastenerRef r, int n, double pcdMm, double z, double extraDz)
    {
        double s = Math.Sign(r.Phi0) == 0 ? 1 : Math.Sign(r.Phi0), rp = pcdMm / 2000.0;
        for (int i = 0; i < n; i++)
        {
            double th = s * Math.PI / n + 2 * Math.PI * i / n, rot = th - r.Phi0;
            var it = new Inst(r.File, rot, z - r.Z0 + extraDz);
            it.Ta = (rp - r.Rp0) * Math.Cos(th); it.Tb = (rp - r.Rp0) * Math.Sin(th);
            inst.Add(it);
        }
    }
    static List<Inst> FlangeBoltParts(ISldWorks sw, string template, Data d, Flange fl, string dir, string stem, List<ModelDoc2> docs, out double vtot)
    {
        var inst = new List<Inst>();
        vtot = 0;
        double dB = fl.Bolt > 0 ? fl.Bolt : 16, t = fl.T / 1000.0, p = CoarsePitch(dB);
        double[] nd = NutDims(dB);
        double w = nd[3] / 1000.0, m = nd[1] / 1000.0, k = 0.625 * dB / 1000.0;
        double zLo = fl.El - t - w;                       // under the head's washer = under side of the shank
        double len = Math.Ceiling((2 * t + 2 * w + m + 2 * p / 1000.0) * 200) / 200;   // round up to 5 mm
        double rp = fl.Pcd / 2000.0, vol;
        string f;
        FastenerRef r;
        // bolt: head below, shank up through both rings
        string key = "bolt M" + Mm(dB) + "x" + Mm(len * 1000);
        if (!fastenerCache.TryGetValue(key, out r))
        {
            NewPartCtx c = NewPart(sw, template);
            double[] refPt = At(c.Fr, 1, 0, 0);
            ExtrudeAt(c.Doc, c.Planes[1], zLo, len, true, "Shank", delegate (SketchManager s2)
            {
                double a0 = SketchAngle(s2, refPt) + Math.PI / fl.N;
                s2.CreateCircleByRadius(rp * Math.Cos(a0), rp * Math.Sin(a0), 0, dB / 2000.0);
            }, c.Up);
            HexAt(c, fl.Pcd, dB, fl.N, nd[0], k * 1000, zLo - k, false, "Bolt head");
            BoltThread(c, dB, zLo + len, Math.Min(len, (2 * dB + 6) / 1000.0));
            double phi = PieceAngle(c.Doc, c.Fr);
            f = Path.Combine(dir, stem + " - Flange bolt M" + Mm(dB) + "x" + Mm(len * 1000) + ".SLDPRT");
            FinishPart(sw, c.Doc, d, f, "Hex bolt (IS 1364-1)", "M" + Mm(dB) + " x " + Mm(len * 1000) + " LG", out vol);
            docs.Add(c.Doc);
            r = new FastenerRef { File = f, Rp0 = rp, Z0 = zLo, Phi0 = double.IsNaN(phi) ? Math.PI / fl.N : phi, Vol = vol };
            fastenerCache[key] = r;
        }
        PlaceFastener(inst, r, fl.N, fl.Pcd, zLo, 0);
        vtot += r.Vol * fl.N;
        // washers: one under the head, one under the nut (same part)
        key = "washer M" + Mm(dB);
        if (!fastenerCache.TryGetValue(key, out r))
        {
            NewPartCtx c = NewPart(sw, template);
            WasherAt(c, fl.Pcd, dB, fl.N, nd[2], nd[3], zLo);
            double phi = PieceAngle(c.Doc, c.Fr);
            f = Path.Combine(dir, stem + " - Flange washer M" + Mm(dB) + ".SLDPRT");
            FinishPart(sw, c.Doc, d, f, "Plain washer (IS 2016)", "M" + Mm(dB) + ", OD " + Mm(nd[2]) + " x " + Mm(nd[3]) + " THK", out vol);
            docs.Add(c.Doc);
            r = new FastenerRef { File = f, Rp0 = rp, Z0 = zLo, Phi0 = double.IsNaN(phi) ? Math.PI / fl.N : phi, Vol = vol };
            fastenerCache[key] = r;
        }
        PlaceFastener(inst, r, fl.N, fl.Pcd, zLo, 0);
        PlaceFastener(inst, r, fl.N, fl.Pcd, zLo, 2 * t + w);
        vtot += r.Vol * fl.N * 2;
        // nut on top of the upper washer
        key = "nut M" + Mm(dB);
        if (!fastenerCache.TryGetValue(key, out r))
        {
            NewPartCtx c = NewPart(sw, template);
            HexAt(c, fl.Pcd, dB, fl.N, nd[0], nd[1], fl.El + t + w, true, "Hex nut");
            double phi = PieceAngle(c.Doc, c.Fr);
            f = Path.Combine(dir, stem + " - Flange nut M" + Mm(dB) + ".SLDPRT");
            FinishPart(sw, c.Doc, d, f, "Hex nut (IS 1364-3)", "M" + Mm(dB) + ", " + Mm(nd[0]) + " A/F x " + Mm(nd[1]) + " HT", out vol);
            docs.Add(c.Doc);
            r = new FastenerRef { File = f, Rp0 = rp, Z0 = fl.El + t + w, Phi0 = double.IsNaN(phi) ? Math.PI / fl.N : phi, Vol = vol };
            fastenerCache[key] = r;
        }
        PlaceFastener(inst, r, fl.N, fl.Pcd, fl.El + t + w, 0);
        vtot += r.Vol * fl.N;
        return inst;
    }
    static double LongestStraightEdge(Body2 b)
    {
        double best = 0;
        try
        {
            foreach (object o in (object[])b.GetEdges())
            {
                var e = (Edge)o; var cv = (Curve)e.GetCurve();
                if (cv == null || !cv.IsLine()) continue;
                var cp = (CurveParamData)e.GetCurveParams3();
                double L = cv.GetLength3(cp.UMinValue, cp.UMaxValue);
                if (L > best) best = L;
            }
        }
        catch (Exception) { }
        return best;
    }
    static Body2 BodyOfDoc(ModelDoc2 doc)
    {
        object[] bs = ((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, true) as object[];
        return bs != null && bs.Length > 0 ? (Body2)bs[0] : null;
    }
    // A flat gusset plate in the plane through the stack axis at 0 deg (thickness centred on it), corners (r, z) in
    // model metres: sheet metal where SOLIDWORKS makes it cleanly (so it flattens), else a plain extrusion.
    static ModelDoc2 BuildFlatGusset(ISldWorks sw, string template, Data d, double[][] rz, double t, string file, string name, string desc, string size, out double vol)
    {
        NewPartCtx c = NewPart(sw, template);
        ModelDoc2 doc = c.Doc;
        Func<double[][]> pts = delegate
        {
            var q = new double[rz.Length][];
            for (int i = 0; i < rz.Length; i++) q[i] = At(c.Fr, rz[i][0], 0, rz[i][1]);
            return q;
        };
        doc.ClearSelection2(true);
        c.Planes[0].Select2(false, 0);
        SketchManager sk = doc.SketchManager;
        sk.InsertSketch(true);
        sk.AddToDB = true;
        PolyModel(sk, pts());
        sk.AddToDB = false;
        TryFullyDefine(sk);
        Feature gsk = CloseSketch(doc, name);
        Feature g = null;
        doc.ClearSelection2(true);
        gsk.Select2(false, 0);
        g = doc.FeatureManager.InsertSheetMetalBaseFlange2(t, false, t, t, t, false, (int)swEndConditions_e.swEndCondMidPlane, (int)swEndConditions_e.swEndCondBlind,
            0, null, true, (int)swSheetMetalReliefTypes_e.swSheetMetalReliefRectangular, 0, 0, 0.5, true, false, true, true);
        string gseen = g == null ? "no feature" : "";
        if (g != null)
        {
            PartSolidVolume(doc);
            double[] sp = SpanAlong(c.Doc, g, c.Fr, c.Fr.En);
            double off = sp == null ? 1 : Math.Abs((sp[0] + sp[1]) / 2);
            if (off > 1e-4) { gseen = "off centre " + F(off * 1000, 1) + " mm"; Delete(doc, g); ClearSheetMetalLeftovers(doc); g = null; }
        }
        if (g == null)
        {
            Delete(doc, gsk);
            g = GussetOffsetSheet(c, t, delegate (SketchManager s2) { PolyModel(s2, pts()); }, ref gseen);
            if (g == null)
            {
                doc.ClearSelection2(true);
                c.Planes[0].Select2(false, 0);
                doc.SketchManager.InsertSketch(true);
                doc.SketchManager.AddToDB = true;
                PolyModel(doc.SketchManager, pts());
                doc.SketchManager.AddToDB = false;
                gsk = CloseSketch(doc, name);
            }
        }
        if (g == null)
        {
            Log("  " + name + " sheet metal: " + gseen);
            sheetNotes.Add(name + " solid (sheet metal: " + gseen + ")");
            g = ExtrudeMid(doc, gsk, t, name);
        }
        g.Name = name; foreach (Body2 bb in BodiesOf(g)) bb.Name = name;
        FinishPart(sw, doc, d, file, desc, size, out vol);
        return doc;
    }

    // Flange gussets (Veda practice, A26 1071): one between each pair of bolts on every ring, standing on the ring's
    // outer face against the shell: 150 high x 8 THK, 20 flat at the top, 10 x 45 chamfer at the root (clear of the
    // shell-to-ring weld), 3 clear of the ring edge; inner edge following the shell. side +1: on the upper ring,
    // standing up; -1: under the lower ring, hanging down. Modelled where they sit, one part per joint and side.
    const double FgH = 0.150, FgT = 0.008, FgTop = 0.020, FgCh = 0.010, FgClr = 0.003;
    static double[][] FlangeGussetShape(Data d, Flange fl, int side)
    {
        double T = fl.T / 1000.0, z0 = side > 0 ? fl.El + T : fl.El - T, zH = z0 + side * FgH, ro = fl.Od / 2000.0;
        double r0 = OuterR(d.Zones, fl.El + side * 0.001), rH = OuterR(d.Zones, zH), rC = r0 + (rH - r0) * FgCh / FgH;
        return new[] {
            new[] { r0 + FgCh, z0 }, new[] { ro - FgClr, z0 }, new[] { ro - FgClr, z0 + side * FgCh },
            new[] { rH + FgTop, zH }, new[] { rH, zH }, new[] { rC, z0 + side * FgCh } };
    }
    public static double FlangeGussetVolume(Data d, Flange fl, int side)
    {
        double[][] q = FlangeGussetShape(d, fl, side);
        double a = 0;
        for (int i = 0; i < q.Length; i++) { double[] p0 = q[i], p1 = q[(i + 1) % q.Length]; a += p0[0] * p1[1] - p1[0] * p0[1]; }
        return Math.Abs(a) / 2 * FgT;
    }
    public static int FlangeGussetWidth(Data d, Flange fl, int side)
    {
        return (int)Math.Round((fl.Od / 2000.0 - FgClr - OuterR(d.Zones, fl.El + side * 0.001)) * 1000);
    }
    static string FlangeGussetFile(string dir, string stem, Flange fl, int side)
    {
        return Path.Combine(dir, stem + " - Flange gusset EL " + F(fl.El, 3) + (side > 0 ? " above" : " below") + ".SLDPRT");
    }

    // ---- Platform knee braces (Veda A26 1071 / A23 1067): one ISA 75 x 75 x 5 under each radial, from the hole in a
    // cleat on the shell (detail X: 120 x 75 x 6 pad on the shell, 75 x 75 x 6 flat cleat) up at 30 deg to the hole in a
    // 75 x 75 x 8 cleat under the ring channel (detail Z), 30 past each hole. The brace's web lies against the cleats
    // (brace on one side of the radial plane, cleats on the other); its ends are trimmed clear of the ring channel and
    // the pad. Each is its own part, modelled at the first radial and used at every radial.
    const double BrAng = 30, BrEnd = 0.030, BrEdge = 0.025, BrLeg = 0.075, BrT = 0.005, BrGauge = 0.040;
    const double CxW = 0.075, CxH = 0.075, CxT = 0.006, PadH = 0.120, PadT = 0.006, CzW = 0.075, CzH = 0.075, CzT = 0.008;
    static double platformBraceVol = 0;
    static double PolyArea(List<double[]> q)
    {
        double a = 0;
        for (int i = 0; i < q.Count; i++) { double[] p0 = q[i], p1 = q[(i + 1) % q.Count]; a += p0[0] * p1[1] - p1[0] * p0[1]; }
        return Math.Abs(a) / 2;
    }
    // keep the part of polygon q (r, z) where k[0]*r + k[1]*z <= k[2]
    static List<double[]> Clip(List<double[]> q, double[] k)
    {
        var o = new List<double[]>();
        for (int i = 0; i < q.Count; i++)
        {
            double[] a = q[i], b = q[(i + 1) % q.Count];
            double fa = k[0] * a[0] + k[1] * a[1] - k[2], fb = k[0] * b[0] + k[1] * b[1] - k[2];
            if (fa <= 0) o.Add(a);
            if ((fa < 0 && fb > 0) || (fa > 0 && fb < 0)) { double t = fa / (fa - fb); o.Add(new[] { a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t }); }
        }
        return o;
    }
    static Feature ExtrudeSide(ModelDoc2 doc, Feature sketch, double depth, bool flip, string name)
    {
        doc.ClearSelection2(true);
        sketch.Select2(false, 0);
        Feature e = doc.FeatureManager.FeatureExtrusion3(true, flip, false, (int)swEndConditions_e.swEndCondBlind, 0, depth, 0,
            false, false, false, false, 0, 0, false, false, false, false, true, true, true, 0, 0, false);
        if (e == null) throw new Exception("SOLIDWORKS could not extrude " + name + ".");
        e.Name = name;
        return e;
    }
    // one plate part in the plane through the axis at 0 deg: profile (r, z), extruded to one side (side +1 / -1) or both
    static string PlatePart(ISldWorks sw, string template, Data d, string file, string name, string desc, string size, List<double[]> rz, double t, int side, out double vol)
    {
        NewPartCtx c = NewPart(sw, template);
        ModelDoc2 doc = c.Doc;
        doc.ClearSelection2(true);
        c.Planes[0].Select2(false, 0);
        SketchManager sk = doc.SketchManager;
        sk.InsertSketch(true);
        sk.AddToDB = true;
        var m = new double[rz.Count][];
        for (int i = 0; i < rz.Count; i++) m[i] = At(c.Fr, rz[i][0], 0, rz[i][1]);
        PolyModel(sk, m);
        sk.AddToDB = false;
        Feature ps = CloseSketch(doc, name);
        Feature f = side == 0 ? ExtrudeMid(doc, ps, t, name) : ExtrudeSide(doc, ps, t, side < 0, name);
        foreach (Body2 b in BodiesOf(f)) b.Name = name;
        FinishPart(sw, doc, d, file, desc, size, out vol);
        try { sw.CloseDoc(doc.GetTitle()); } catch (Exception) { }
        return file;
    }
    static void PlatformBraces(ISldWorks sw, string template, Data d, Platform p, PlatformLayout L, string file, List<double> angles)
    {
        platformBraceVol = 0;
        string stemP = Path.Combine(Path.GetDirectoryName(file), Path.GetFileNameWithoutExtension(file));
        double zCb = L.Ycb, rU = L.Rout - ChB - CzW / 2, zU = zCb - BrEdge;
        double rL = L.Rs + PadT + CxW - BrEdge, zL = zU - (rU - rL) * Math.Tan(BrAng * Math.PI / 180);
        double ux = rU - rL, uz = zU - zL, ul = Math.Sqrt(ux * ux + uz * uz); ux /= ul; uz /= ul;
        double nx = -uz, nz = ux;   // in the plane, square to the brace, pointing up and in
        Func<double, double, double, double, List<double[]>> strip = delegate (double n0, double n1, double s0, double s1)
        {
            var q = new List<double[]>();
            foreach (double[] st in new[] { new[] { s0, n0 }, new[] { s1, n0 }, new[] { s1, n1 }, new[] { s0, n1 } })
                q.Add(new[] { rL + ux * st[0] + nx * st[1], zL + uz * st[0] + nz * st[1] });
            // trimmed clear of the ring channel's underside and of the pad on the shell
            q = Clip(q, new[] { 0.0, 1.0, zCb - 0.002 });
            q = Clip(q, new[] { -1.0, 0.0, -(L.Rs + PadT + 0.002) });
            return q;
        };
        double sA = -BrEnd, sB = ul + BrEnd;
        var web = strip(-BrGauge, BrLeg - BrGauge, sA, sB);
        var fl = strip(-BrGauge, -BrGauge + BrT, sA, sB);
        // the angle: web BrT thick on side +1, the leg along its heel BrLeg wide on the same side
        string bf = stemP + " - Knee brace.SLDPRT";
        {
            NewPartCtx c = NewPart(sw, template);
            ModelDoc2 doc = c.Doc;
            Feature[] sk2 = new Feature[2];
            int i2 = 0;
            foreach (List<double[]> q in new[] { web, fl })
            {
                doc.ClearSelection2(true);
                c.Planes[0].Select2(false, 0);
                doc.SketchManager.InsertSketch(true);
                doc.SketchManager.AddToDB = true;
                var m = new double[q.Count][];
                for (int i = 0; i < q.Count; i++) m[i] = At(c.Fr, q[i][0], 0, q[i][1]);
                PolyModel(doc.SketchManager, m);
                doc.SketchManager.AddToDB = false;
                sk2[i2] = CloseSketch(doc, i2 == 0 ? "Brace web" : "Brace leg");
                ExtrudeSide(doc, sk2[i2], i2 == 0 ? BrT : BrLeg, false, i2 == 0 ? "Knee brace" : "Knee brace leg");
                i2++;
            }
            foreach (Body2 b in (object[])((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, false)) b.Name = "Knee brace";
            double v;
            FinishPart(sw, doc, d, bf, "Knee brace", "ISA 75 x 75 x 5 x " + Mm((sB - sA) * 1000) + " LG (" + Mm(ul * 1000) + " c/c holes, IS 808)", out v);
            try { sw.CloseDoc(doc.GetTitle()); } catch (Exception) { }
        }
        double bv = PolyArea(web) * BrT + PolyArea(fl) * (BrLeg - BrT);
        // pad on the shell, cleat on it (detail X), cleat under the ring channel (detail Z): on the other side of the plane
        double v1, v2, v3;
        var pad = new List<double[]> { new[] { L.Rs, zL - PadH / 2 }, new[] { L.Rs + PadT, zL - PadH / 2 }, new[] { L.Rs + PadT, zL + PadH / 2 }, new[] { L.Rs, zL + PadH / 2 } };
        var cx = new List<double[]> { new[] { L.Rs + PadT, zL - CxH / 2 }, new[] { L.Rs + PadT + CxW, zL - CxH / 2 }, new[] { L.Rs + PadT + CxW, zL + CxH / 2 }, new[] { L.Rs + PadT, zL + CxH / 2 } };
        var cz = new List<double[]> { new[] { rU - CzW / 2, zCb - CzH }, new[] { rU + CzW / 2, zCb - CzH }, new[] { rU + CzW / 2, zCb }, new[] { rU - CzW / 2, zCb } };
        string pf = PlatePart(sw, template, d, stemP + " - Brace pad.SLDPRT", "Brace pad", "Pad plate on the shell (knee brace, detail X)", "120 x 75 x 6 THK", pad, CxW, 0, out v1);
        string xf = PlatePart(sw, template, d, stemP + " - Brace cleat X.SLDPRT", "Brace cleat X", "Knee brace cleat on the shell (detail X)", "FLAT 75 x 6 THK x 75 LG, hole 18", cx, CxT, -1, out v2);
        string zf = PlatePart(sw, template, d, stemP + " - Brace cleat Z.SLDPRT", "Brace cleat Z", "Knee brace cleat under the ring (detail Z)", "75 x 75 x 8 THK, hole 18", cz, CzT, -1, out v3);
        foreach (double a in angles)
            foreach (string f in new[] { bf, pf, xf, zf }) extraInst.Add(new Inst(f, a, 0));
        platformBraceVol = angles.Count * (bv + PolyArea(pad) * CxW + PolyArea(cx) * CxT + PolyArea(cz) * CzT);
        Log("  knee braces on P" + p.No + ": " + angles.Count + " x ISA 75x75x5, " + Mm(ul * 1000) + " c/c holes, with pads and cleats");
    }

    static List<Inst> BuildBaseParts(ISldWorks sw, string template, Data d, string dir, string stem, List<ModelDoc2> docs)
    {
        BaseChair b = d.Base; BaseLayout L = Layout(d);
        var inst = new List<Inst>();
        double vol;
        string f;
        // base plate (EL 0 down) and top plate
        {
            NewPartCtx c = NewPart(sw, template);
            SheetPlateAt(c, 0, b.PlateT / 1000.0, false, "Base plate", delegate (SketchManager sk) { Annulus(sk, b.PlateOd, b.PlateId, b.BoltN, b.Pcd, b.Hole, BoltA0(c.Fr, sk, b)); });
            f = Path.Combine(dir, stem + " - Base plate.SLDPRT");
            FinishPart(sw, c.Doc, d, f, "Base plate", "OD " + Mm(b.PlateOd) + " / ID " + Mm(b.PlateId) + " x " + Mm(b.PlateT) + " THK, " + b.BoltN + " holes dia " + Mm(b.Hole) + " on PCD " + Mm(b.Pcd), out vol);
            docs.Add(c.Doc); inst.Add(new Inst(f, 0, 0));
        }
        {
            NewPartCtx c = NewPart(sw, template);
            SheetPlateAt(c, L.ElTopPlate, b.TopT / 1000.0, true, "Top plate", delegate (SketchManager sk) { Annulus(sk, b.TopOd, L.TopId, b.BoltN, b.Pcd, b.Hole, BoltA0(c.Fr, sk, b)); });
            f = Path.Combine(dir, stem + " - Top plate.SLDPRT");
            FinishPart(sw, c.Doc, d, f, "Top plate (chair)", "OD " + Mm(b.TopOd) + " / ID " + Mm(L.TopId) + " x " + Mm(b.TopT) + " THK, " + b.BoltN + " holes dia " + Mm(b.Hole) + " on PCD " + Mm(b.Pcd), out vol);
            docs.Add(c.Doc); inst.Add(new Inst(f, 0, 0));
        }
        // gusset at 0 deg: plate in the plane through the axis, thickness centred on it
        {
            NewPartCtx c = NewPart(sw, template);
            ModelDoc2 doc = c.Doc;
            doc.ClearSelection2(true);
            c.Planes[0].Select2(false, 0);
            SketchManager sk = doc.SketchManager;
            sk.InsertSketch(true);
            sk.AddToDB = true;
            PolyModel(sk, new[] { At(c.Fr, L.GussetIn0, 0, 0), At(c.Fr, L.GussetOut, 0, 0), At(c.Fr, L.GussetOut, 0, L.ElTopPlate), At(c.Fr, L.GussetInH, 0, L.ElTopPlate) });
            sk.AddToDB = false;
            TryFullyDefine(sk);
            Feature gsk = CloseSketch(doc, "Gusset");
            double t = b.GussetT / 1000.0;
            Feature g = null;
            doc.ClearSelection2(true);
            gsk.Select2(false, 0);
            g = doc.FeatureManager.InsertSheetMetalBaseFlange2(t, false, t, t, t, false, (int)swEndConditions_e.swEndCondMidPlane, (int)swEndConditions_e.swEndCondBlind,
                0, null, true, (int)swSheetMetalReliefTypes_e.swSheetMetalReliefRectangular, 0, 0, 0.5, true, false, true, true);
            string gseen = g == null ? "no feature" : "";
            if (g != null)
            {
                PartSolidVolume(doc);   // rebuild before measuring
                double[] sp = SpanAlong(c.Doc, g, c.Fr, c.Fr.En);
                double off = sp == null ? 1 : Math.Abs((sp[0] + sp[1]) / 2);
                if (off > 1e-4) { gseen = "off centre " + F(off * 1000, 1) + " mm"; Delete(doc, g); ClearSheetMetalLeftovers(doc); g = null; }
            }
            if (g == null)
            {
                // SOLIDWORKS 2025 thickens a closed-profile base flange to one side only: draw the gusset on a plane t/2
                // off the Front plane and thicken back across it, so it still sits centred on its radial line
                Delete(doc, gsk);
                g = GussetOffsetSheet(c, t, delegate (SketchManager s2)
                {
                    PolyModel(s2, new[] { At(c.Fr, L.GussetIn0, 0, 0), At(c.Fr, L.GussetOut, 0, 0), At(c.Fr, L.GussetOut, 0, L.ElTopPlate), At(c.Fr, L.GussetInH, 0, L.ElTopPlate) });
                }, ref gseen);
                if (g == null)
                {
                    doc.ClearSelection2(true);
                    c.Planes[0].Select2(false, 0);
                    doc.SketchManager.InsertSketch(true);
                    doc.SketchManager.AddToDB = true;
                    PolyModel(doc.SketchManager, new[] { At(c.Fr, L.GussetIn0, 0, 0), At(c.Fr, L.GussetOut, 0, 0), At(c.Fr, L.GussetOut, 0, L.ElTopPlate), At(c.Fr, L.GussetInH, 0, L.ElTopPlate) });
                    doc.SketchManager.AddToDB = false;
                    gsk = CloseSketch(doc, "Gusset");
                }
            }
            if (g == null)
            {
                Log("  gusset sheet metal: " + gseen);
                sheetNotes.Add("Gusset solid (sheet metal: " + gseen + ")");
                g = ExtrudeMid(doc, gsk, t, "Gusset");
            }
            g.Name = "Gusset"; foreach (Body2 bb in BodiesOf(g)) bb.Name = "Gusset";
            f = Path.Combine(dir, stem + " - Gusset.SLDPRT");
            FinishPart(sw, doc, d, f, "Gusset (chair)", Mm((L.GussetOut - L.GussetIn0) * 1000) + " (bottom) / " + Mm((L.GussetOut - L.GussetInH) * 1000) + " (top) x " + Mm(b.GussetH) + " high x " + Mm(b.GussetT) + " THK", out vol);
            docs.Add(doc);
            for (int k = 0; k < b.GussetN; k++) inst.Add(new Inst(f, 2 * Math.PI * k / b.GussetN, 0));
        }
        // foundation bolt (plain part) and anchor plate (sheet metal) at the first bolt, used at every bolt
        {
            NewPartCtx c = NewPart(sw, template);
            ExtrudeAt(c.Doc, c.Planes[1], L.ElBoltBottom, b.BoltL / 1000.0, true, "Foundation bolt", delegate (SketchManager s2)
            {
                double a0 = BoltA0(c.Fr, s2, b);
                s2.CreateCircleByRadius(b.Pcd / 2000.0 * Math.Cos(a0), b.Pcd / 2000.0 * Math.Sin(a0), 0, b.BoltD / 2000.0);
            }, c.Up);
            // the threaded end above the chair: chamfered tip and a cosmetic thread (shown as a thread in drawings)
            BoltThread(c, b.BoltD, L.ElBoltTop, b.BoltProj / 1000.0 + b.TopT / 1000.0 + 0.030);
            f = Path.Combine(dir, stem + " - Foundation bolt.SLDPRT");
            FinishPart(sw, c.Doc, d, f, "Foundation bolt", "M" + Mm(b.BoltD) + " x " + Mm(b.BoltL) + " LG", out vol);
            docs.Add(c.Doc);
            for (int k = 0; k < b.BoltN; k++) inst.Add(new Inst(f, 2 * Math.PI * k / b.BoltN, 0));
        }
        // washer and nuts on the top plate (IS 2016 washer, IS 1364 hex nuts: a nut and a lock nut where the bolt
        // stands proud enough), each its own part used at every bolt
        baseExtraVol = 0;
        {
            double[] nd = NutDims(b.BoltD);   // AF, height, washer OD, washer t (mm)
            double z = L.ElTopPlate + b.TopT / 1000.0;
            {
                NewPartCtx c = NewPart(sw, template);
                ExtrudeAt(c.Doc, c.Planes[1], z, nd[3] / 1000.0, true, "Washer", delegate (SketchManager s2)
                {
                    double a0 = BoltA0(c.Fr, s2, b), rp = b.Pcd / 2000.0;
                    s2.CreateCircleByRadius(rp * Math.Cos(a0), rp * Math.Sin(a0), 0, nd[2] / 2000.0);
                    s2.CreateCircleByRadius(rp * Math.Cos(a0), rp * Math.Sin(a0), 0, (b.BoltD + 1) / 2000.0);
                }, c.Up);
                f = Path.Combine(dir, stem + " - Washer M" + Mm(b.BoltD) + ".SLDPRT");
                FinishPart(sw, c.Doc, d, f, "Plain washer (IS 2016)", "M" + Mm(b.BoltD) + ", OD " + Mm(nd[2]) + " x " + Mm(nd[3]) + " THK", out vol);
                docs.Add(c.Doc);
                for (int k = 0; k < b.BoltN; k++) inst.Add(new Inst(f, 2 * Math.PI * k / b.BoltN, 0));
                baseExtraVol += vol * b.BoltN;
            }
            z += nd[3] / 1000.0;
            int nuts = b.BoltProj >= nd[3] + 2 * nd[1] ? 2 : 1;
            {
                NewPartCtx c = NewPart(sw, template);
                HexNut(c, b, nd, z);
                f = Path.Combine(dir, stem + " - Hex nut M" + Mm(b.BoltD) + ".SLDPRT");
                FinishPart(sw, c.Doc, d, f, "Hex nut (IS 1364-3)", "M" + Mm(b.BoltD) + ", " + Mm(nd[0]) + " A/F x " + Mm(nd[1]) + " HT", out vol);
                docs.Add(c.Doc);
                for (int n = 0; n < nuts; n++)
                    for (int k = 0; k < b.BoltN; k++) inst.Add(new Inst(f, 2 * Math.PI * k / b.BoltN, n * nd[1] / 1000.0));
                baseExtraVol += vol * b.BoltN * nuts;
            }
        }
        {
            NewPartCtx c = NewPart(sw, template);
            SheetPlateAt(c, L.ElBoltBottom + AnchorUp, b.AnchorT / 1000.0, true, "Anchor plate", delegate (SketchManager s2)
            {
                double a0 = BoltA0(c.Fr, s2, b), h = b.AnchorSide / 2000.0, rp = b.Pcd / 2000.0;
                Rotated(s2, a0, new[] { new[] { rp - h, -h }, new[] { rp + h, -h }, new[] { rp + h, h }, new[] { rp - h, h } });
                s2.CreateCircleByRadius(rp * Math.Cos(a0), rp * Math.Sin(a0), 0, b.BoltD / 2000.0);
            });
            f = Path.Combine(dir, stem + " - Anchor plate.SLDPRT");
            FinishPart(sw, c.Doc, d, f, "Anchor plate", Mm(b.AnchorSide) + " x " + Mm(b.AnchorSide) + " x " + Mm(b.AnchorT) + " THK, centre hole dia " + Mm(b.BoltD), out vol);
            docs.Add(c.Doc);
            for (int k = 0; k < b.BoltN; k++) inst.Add(new Inst(f, 2 * Math.PI * k / b.BoltN, 0));
        }
        return inst;
    }

    // ---------------- Accessories (manhole, sampling port, canopy, lightning arrester, aviation lamp, junction boxes) ----------------
    static double PolyAreaRZ(List<double[]> q, out double rBar)
    {
        double a = 0, cr = 0;
        for (int i = 0; i < q.Count; i++)
        {
            double[] p = q[i], n = q[(i + 1) % q.Count];
            double c = p[0] * n[1] - n[0] * p[1];
            a += c; cr += (p[0] + n[0]) * c;
        }
        rBar = Math.Abs(a) > 1e-15 ? cr / (3 * a) : 0;
        return Math.Abs(a) / 2;
    }
    // The canopy cone is a rolled plate: revolved short of a full turn (seam) with a small hole at the apex.
    // Canopy cone as built (BuildCanopyCone): a lofted-bend plate under the cone's top surface from the rim to a
    // 50 mm apex hole, thickness normal to the surface, seam gap; volume = angle x (t L (r1 + R) / 2 - t^2 / 2 sin b L)
    const double CanopyHoleR = 0.025;
    static void CanopyGeo(AccPiece q, out double R, out double ya, out double yr, out double t, out double beta)
    {
        ya = q.Poly[0][1]; R = q.Poly[1][0]; yr = q.Poly[1][1];
        double tv = q.Poly[1][1] - q.Poly[2][1];
        beta = Math.Atan2(ya - yr, R);
        t = tv * Math.Cos(beta);
    }
    static double CanopyConeVolume(AccPiece q)
    {
        double R, ya, yr, t, b; CanopyGeo(q, out R, out ya, out yr, out t, out b);
        double r1 = CanopyHoleR, L = (R - r1) / Math.Cos(b), ang = 2 * Math.PI - SeamGap / r1;
        return ang * (t * L * (r1 + R) / 2 - t * t / 2 * Math.Sin(b) * L);
    }
    static readonly List<Inst> extraInst = new List<Inst>();
    static double platformCut, platformToeLess, subRot;
    static readonly Dictionary<string, string> bodyAlias = new Dictionary<string, string>();   // body name after a cut -> its own name   // last platform's ladder opening (m3); rotation for the next sub-assembly (rad)   // parts built on their own, added to the next sub-assembly
    // A rolled / bent flat bar as its own sheet-metal part: base flange from an open profile on the level y, thickness t
    // to the side that gives the wanted volume, h up. It has a Flat-Pattern, so Flatten works and the blank is known.
    static string BuildBandPart(ISldWorks sw, string template, Data d, string file, string name, string desc, string size, double y, double t, double h, double want, Action<SketchManager, Frame> draw)
    {
        NewPartCtx c = NewPart(sw, template);
        ModelDoc2 doc = c.Doc;
        OpenLevelSketch(doc, c.Planes[1], c.Fr, y, name);
        SketchManager sk = doc.SketchManager;
        sk.AddToDB = true; draw(sk, c.Fr); sk.AddToDB = false;
        TryFullyDefine(sk);
        Feature sketch = CloseSketch(doc, name);
        Feature made = null; string seen = "";
        foreach (bool flipT in new[] { false, true })
            foreach (bool flipD in new[] { false, true })
            {
                if (made != null) break;
                doc.ClearSelection2(true);
                sketch.Select2(false, 0);
                Feature f = doc.FeatureManager.InsertSheetMetalBaseFlange2(t, flipT, t, h, 0, flipD, (int)swEndConditions_e.swEndCondBlind, (int)swEndConditions_e.swEndCondBlind,
                    0, null, true, (int)swSheetMetalReliefTypes_e.swSheetMetalReliefRectangular, 0, 0, 0.5, true, false, true, true);
                if (f == null) { seen += " [none]"; continue; }
                double v = PartSolidVolume(doc);
                if (UpRangeX(doc, f, c.Fr, y, y + h) && Math.Abs(v / want - 1) < 1e-4) { made = f; break; }
                seen += " [" + F(v / want, 4) + "]";
                Delete(doc, f); ClearSheetMetalLeftovers(doc);
            }
        if (made == null) throw new Exception("SOLIDWORKS could not make " + name + " as sheet metal:" + seen);
        made.Name = name;
        foreach (Body2 b in BodiesOf(made)) b.Name = name;
        double vol;
        FinishPart(sw, doc, d, file, desc, size, out vol);
        Log("  " + name + ": sheet-metal base flange, " + F(vol * 1e6, 1) + " cm3 against " + F(want * 1e6, 1) + " cm3");
        try { sw.CloseDoc(doc.GetTitle()); } catch (Exception) { }
        return file;
    }
    static void BuildCanopyCone(ISldWorks sw, string template, Data d, AccPiece q, string file)
    {
        double R, ya, yr, t, beta; CanopyGeo(q, out R, out ya, out yr, out t, out beta);
        double r1 = CanopyHoleR, z1 = ya - (ya - yr) * r1 / R, gap = SeamGap / r1, want = CanopyConeVolume(q);
        NewPartCtx c = NewPart(sw, template);
        ModelDoc2 doc = c.Doc;
        OpenLevelSketch(doc, c.Planes[1], c.Fr, yr, "Canopy rim");
        SketchManager sk = doc.SketchManager;
        sk.AddToDB = true; SeamArc(sk, c.Fr, R, yr, gap); sk.AddToDB = false;
        TryFullyDefine(sk);
        Feature s1 = CloseSketch(doc, "Canopy rim");
        OpenLevelSketch(doc, c.Planes[1], c.Fr, z1, "Canopy apex");
        sk = doc.SketchManager;
        sk.AddToDB = true; SeamArc(sk, c.Fr, r1, z1, gap); sk.AddToDB = false;
        TryFullyDefine(sk);
        Feature s2 = CloseSketch(doc, "Canopy apex");
        Feature made = null; string seen = "";
        foreach (int dirType in new[] { 0, 1 })
            foreach (int mark in new[] { 1, 0 })
            {
                if (made != null) break;
                doc.ClearSelection2(true);
                s1.Select2(false, mark); s2.Select2(true, mark);
                Feature f = doc.FeatureManager.InsertSheetMetalLoftedBend2(dirType, t, true, t, false, (int)swLoftedBendFacetOptions_e.swChordTolerance, 0.0005, 4, 0.1, 0.1);
                if (f == null) { seen += " [no loft " + dirType + mark + "]"; continue; }
                double v = PartSolidVolume(doc);
                double[] sp = SpanAlong(doc, f, c.Fr, c.Fr.Up);
                // the plate lies under the top surface: its highest point is the apex edge of that surface
                bool under = sp != null && Math.Abs(sp[1] - z1) < 0.001;
                if (under && Math.Abs(v / want - 1) < 0.01) { made = f; break; }
                seen += " [" + F(v / want, 4) + (sp == null ? "" : " top " + F(sp[1] - z1, 4)) + "]";
                Delete(doc, f); ClearSheetMetalLeftovers(doc);
            }
        if (made == null) throw new Exception("SOLIDWORKS could not make the canopy cone as sheet metal:" + seen);
        made.Name = "Canopy cone";
        foreach (Body2 b in BodiesOf(made)) b.Name = "Canopy cone";
        double vol;
        FinishPart(sw, doc, d, file, "Canopy cone", q.Desc, out vol);
        Log("  canopy cone: lofted bend, " + F(vol * 1e6, 0) + " cm3 against " + F(want * 1e6, 0) + " cm3 (" + F((vol / want - 1) * 100, 3) + " %)");
        try { sw.CloseDoc(doc.GetTitle()); } catch (Exception) { }
        extraInst.Add(new Inst(file, 0, 0));
    }
    static bool RolledRev(AccPiece q) { return q.Kind == "rev" && q.Name.StartsWith("Canopy cone", StringComparison.OrdinalIgnoreCase); }
    static List<double[]> RolledPoly(AccPiece q, out double rmax)
    {
        rmax = 0;
        var pl = new List<double[]>();
        foreach (double[] pt in q.Poly) { pl.Add(new[] { Math.Max(pt[0], 0.025), pt[1] }); rmax = Math.Max(rmax, pt[0]); }
        return pl;
    }
    public static double AccPieceVolume(AccPiece q)
    {
        double rb;
        switch (q.Kind)
        {
            case "slab": return PolyAreaRZ(q.Poly, out rb) * (q.V1 - q.V0);
            case "rad": return (q.Id < 0 ? Math.Sqrt(3) / 2 * q.Id * q.Id - Math.PI / 4 * q.Od * q.Od : Math.PI / 4 * (q.Od * q.Od - q.Id * q.Id)) * q.Len;
            case "radcut": return -Math.PI / 4 * q.Od * q.Od * q.Len;
            case "vcyl": return Math.PI / 4 * (q.Od * q.Od - q.Id * q.Id) * (q.Z1 - q.Z0);
            case "rev":
                {
                    if (RolledRev(q)) return CanopyConeVolume(q);
                    double a = PolyAreaRZ(q.Poly, out rb); return 2 * Math.PI * Math.Abs(rb) * a;
                }
        }
        return 0;
    }
    public static double AccVolume(AccPart a) { double v = 0; foreach (AccPiece q in a.Pieces) v += AccPieceVolume(q); return v; }
    // Extrude a sketch drawn in the plane through the axis at th, from v0 to v1 across that plane (+ towards th + 90 deg).
    static Feature ExtrudeAcross(ModelDoc2 doc, Feature sketch, Frame fr, double th, double v0, double v1, string name)
    {
        double[] o = At(fr, 0, 0, 0), tdir = Sub(At(fr, 1, th + Math.PI / 2, 0), o);
        double want = (v0 + v1) / 2, depth = v1 - v0;
        string tried = "";
        bool fromPlane = Math.Abs(v0) < 1e-9 || Math.Abs(v1) < 1e-9;
        foreach (int combo in new[] { 0, 1, 2, 3, 4 })
        {
            Feature e;
            doc.ClearSelection2(true);
            sketch.Select2(false, 0);
            if (combo == 4)
            {
                if (Math.Abs(v0 + v1) > 1e-9) continue;   // mid-plane only when centred on the plane
                e = doc.FeatureManager.FeatureExtrusion3(true, false, false, (int)swEndConditions_e.swEndCondMidPlane, 0, depth, 0,
                    false, false, false, false, 0, 0, false, false, false, false, false, true, true, (int)swStartConditions_e.swStartSketchPlane, 0, false);
            }
            else
            {
                bool dir = (combo & 1) != 0, flip = (combo & 2) != 0;
                double off = Math.Min(Math.Abs(v0), Math.Abs(v1));
                if (Math.Sign(v0) != Math.Sign(v1) && !fromPlane) continue;   // straddles the plane: mid-plane above handles the centred case
                int start = off < 1e-9 ? (int)swStartConditions_e.swStartSketchPlane : (int)swStartConditions_e.swStartOffset;
                if (off < 1e-9 && flip) continue;
                e = doc.FeatureManager.FeatureExtrusion3(true, false, dir, (int)swEndConditions_e.swEndCondBlind, 0, depth, 0,
                    false, false, false, false, 0, 0, false, false, false, false, false, true, true, start, off, flip);
            }
            if (e == null) continue;
            var bx = (double[])BodyOf(e).GetBodyBox();
            double[] c = Sub(new[] { (bx[0] + bx[3]) / 2, (bx[1] + bx[4]) / 2, (bx[2] + bx[5]) / 2 }, o);
            double got = Dot(c, tdir) / Dot(tdir, tdir);
            // the box centre of a slab on a curved shell is not exactly mid-width, so allow a few mm
            if (Math.Abs(got - want) < 0.004 + 0.05 * depth) { e.Name = name; return e; }
            tried += " " + F(got, 3);
            Delete(doc, e);
        }
        throw new Exception("Could not place " + name + " (" + F(want, 3) + " wanted, got" + tried + ").");
    }
    static ModelDoc2 BuildAccessory(ISldWorks sw, string template, Data d, AccPart a, string file, out double mass, out double volume)
    {
        var doc = (ModelDoc2)sw.NewDocument(template, 0, 0, 0);
        if (doc == null) throw new Exception("SOLIDWORKS could not create a new part from " + template);
        Quiet(doc, true);
        List<Feature> planes = Planes(doc);
        doc.FeatureManager.InsertWeldmentFeature();
        doc.ClearSelection2(true);
        if (!planes[0].Select2(false, 0) || !planes[2].Select2(true, 0)) throw new Exception("Could not select the Front and Right planes.");
        if (!doc.InsertAxis2(true)) throw new Exception("Could not create the stack axis.");
        Feature axis = Last(doc);
        axis.Name = "Stack axis";
        Feature front = planes[0];
        doc.ClearSelection2(true);
        front.Select2(false, 0);
        doc.SketchManager.InsertSketch(true);
        Frame fr = ReadFrame(doc.SketchManager);
        doc.SketchManager.InsertSketch(true);
        { Feature e0 = Last(doc); if (e0 != null && e0.GetTypeName2() == "ProfileFeature") Delete(doc, e0); }
        int up = 0; for (int k = 1; k < 3; k++) if (Math.Abs(fr.Up[k]) > Math.Abs(fr.Up[up])) up = k;
        var info = new Dictionary<string, string[]>();
        var dummy = new Platform { No = 0 };
        int no = 0;
        foreach (AccPiece q in a.Pieces)
        {
            no++;
            double th = q.Th * Math.PI / 180;
            string nm = q.Name + " " + no;
            Feature f = null;
            if (q.Kind == "slab")
            {
                OpenAxialSketch(doc, front, axis, fr, th, nm);
                SketchManager sk = doc.SketchManager;
                sk.AddToDB = true;
                var m = new double[q.Poly.Count][];
                for (int i = 0; i < q.Poly.Count; i++) m[i] = At(fr, q.Poly[i][0], th, q.Poly[i][1]);
                PolyModel(sk, m);
                sk.AddToDB = false;
                Feature sketch = CloseSketch(doc, nm);
                f = ExtrudeAcross(doc, sketch, fr, th, q.V0, q.V1, nm);
            }
            else if (q.Kind == "rad")
            {
                double od = q.Od, id = q.Id, z = q.Z, v = q.V;
                f = RadialMember(doc, front, axis, fr, th, q.R0, q.Len, nm, dummy, delegate (SketchManager sk, Func<double, double, double[]> P)
                {
                    if (id < 0)
                    {   // hexagon (bolt head, nut, plug): -id across flats, flats top and bottom; od = the hole (0 = solid)
                        double ac = -id / Math.Cos(Math.PI / 6) / 2;
                        var pts = new double[6][];
                        for (int i = 0; i < 6; i++) { double ang = i * Math.PI / 3; pts[i] = P(v + ac * Math.Cos(ang), z + ac * Math.Sin(ang)); }
                        for (int i = 0; i < 6; i++) sk.CreateLine(pts[i][0], pts[i][1], 0, pts[(i + 1) % 6][0], pts[(i + 1) % 6][1], 0);
                        if (od > 0) { double[] hc = P(v, z); sk.CreateCircleByRadius(hc[0], hc[1], 0, od / 2); }
                        return;
                    }
                    double[] c = P(v, z);
                    sk.CreateCircleByRadius(c[0], c[1], 0, od / 2);
                    if (id > 0) sk.CreateCircleByRadius(c[0], c[1], 0, id / 2);
                }, v);
            }
            else if (q.Kind == "radcut")
            {
                RadialHole(doc, front, axis, fr, th, q.R0, q.Len, q.Od, q.V, q.Z, nm);
                continue;   // no body of its own; the pieces it passes through lose the hole
            }
            else if (q.Kind == "vcyl")
            {
                double u = q.U, od = q.Od, id = q.Id;
                f = ExtrudeAt(doc, planes[1], q.Z0, q.Z1 - q.Z0, true, nm, delegate (SketchManager s3)
                {
                    double ar = SketchAngle(s3, At(fr, 1, th, 0));
                    s3.CreateCircleByRadius(u * Math.Cos(ar), u * Math.Sin(ar), 0, od / 2);
                    if (id > 0) s3.CreateCircleByRadius(u * Math.Cos(ar), u * Math.Sin(ar), 0, id / 2);
                }, up);
            }
            else if (q.Kind == "rev" && RolledRev(q))
            {
                // the canopy cone is its own sheet-metal part (lofted bend, flattens), added to the canopy sub-assembly
                BuildCanopyCone(sw, template, d, q, Path.Combine(Path.GetDirectoryName(file), Path.GetFileNameWithoutExtension(file) + " - Canopy cone.SLDPRT"));
                continue;
            }
            else if (q.Kind == "rev")
            {
                List<double[]> pl = q.Poly;
                // the canopy cone is a rolled plate: a small hole at the apex and the 0.2 mm seam, so it can be sheet metal
                bool rolled = RolledRev(q);
                double rmax = 0;
                if (rolled) pl = RolledPoly(q, out rmax);
                f = Revolve(doc, front, axis, nm, delegate (SketchManager sk)
                {
                    var pts = new double[pl.Count][];
                    for (int i = 0; i < pl.Count; i++) pts[i] = ToSketch(sk, At(fr, pl[i][0], 0, pl[i][1]));
                    PolyS(sk, pts);
                }, rolled ? RolledAngle(rmax) : 2 * Math.PI);
            }
            if (f == null) throw new Exception("Could not make " + nm + " of the " + a.Name.ToLower() + ".");
            double want = AccPieceVolume(q), got = 0;
            foreach (Body2 b in BodiesOf(f)) { b.Name = q.Name + "#" + no; got += ((double[])b.GetMassProperties(1))[3]; }
            if (want > 0 && Math.Abs(got / want - 1) > 0.01) throw new Exception(nm + " of the " + a.Name.ToLower() + " came out at " + F(got * 1e6, 0) + " cm3 against " + F(want * 1e6, 0) + " cm3.");
            info[q.Name] = new[] { q.Name, q.Desc };
        }
        string cfg = doc.ConfigurationManager.ActiveConfiguration.Name;
        SetMaterial(sw, (PartDoc)doc, cfg, d);
        DescribeCutList(doc, info, d.Density);
        CustomPropertyManager pp = doc.Extension.get_CustomPropertyManager("");
        Prop(pp, "Description", a.Desc);
        Prop(pp, "Design", d.Name);
        Prop(pp, "Material", d.Material);
        Prop(pp, "Made by", "Stack Studio");
        doc.ForceRebuild3(false);
        doc.ClearSelection2(true);
        doc.ShowNamedView2("", (int)swStandardViews_e.swIsometricView);
        Quiet(doc, false);
        doc.ViewZoomtofit2();
        var mp = (MassProperty)doc.Extension.CreateMassProperty();
        mass = mp == null ? 0 : mp.Mass;
        volume = mp == null ? 0 : mp.Volume;
        Prop(pp, "Weight", F(mass, 1) + " kg");
        int errors = 0, warnings = 0;
        if (!doc.Extension.SaveAs3(file, (int)swSaveAsVersion_e.swSaveAsCurrentVersion,
            (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings))
            throw new Exception("SOLIDWORKS could not save " + file + " (error code " + errors + "). Is a file of that name open in SOLIDWORKS?");
        return doc;
    }

    // ---------------- Spiral staircase (Veda A27 1008 sheet 2) ----------------
    // Step (u = out from the shell surface, v = across, + in the climbing direction), mm: bracket 6 THK bent 50-250-50,
    // 50 high, against the shell (u 0-50); ISA 50 x 6 frame from u 50 (200 wide) to u 850 (300 wide), modelled as its
    // web (6 x 50 deep) and flange (50 x 6) rings under the plate; chequered plate 790 x 190/290 x 5 on top (u 55-845);
    // two ISA 50 x 6 legs 244 long hanging at the trailing side, at the shell end and the outer end. 40 NB post 1000
    // high at u 820 on every second step and the last. Top rail 32 NB at +1000 and mid rail 25 NB at +500 through the
    // post centres, toe flat 150 x 6 outside the step ends, all wound as helices of the stair pitch.
    const double SPostOD = 0.0483, SPostT = 0.0032, SMidOD = 0.0337, SMidT = 0.0032, SPostU = 0.820, SOutU = 0.850, SToeH = 0.150, SToeT = 0.006;
    static double[][] Quad(double u0, double hw0, double u1, double hw1) { return new[] { new[] { u0, -hw0 }, new[] { u1, -hw1 }, new[] { u1, hw1 }, new[] { u0, hw0 } }; }
    // convex polygon (anticlockwise in u, v) moved inwards by d
    static double[][] Inset(double[][] q, double d)
    {
        int n = q.Length; var lines = new double[n][];
        for (int i = 0; i < n; i++)
        {
            double[] a = q[i], b = q[(i + 1) % n];
            double dx = b[0] - a[0], dy = b[1] - a[1], L = Math.Sqrt(dx * dx + dy * dy), nx = -dy / L, ny = dx / L;   // left normal = inwards
            lines[i] = new[] { a[0] + nx * d, a[1] + ny * d, dx, dy };
        }
        var r = new double[n][];
        for (int i = 0; i < n; i++)
        {
            double[] l1 = lines[(i + n - 1) % n], l2 = lines[i];
            double den = l1[2] * l2[3] - l1[3] * l2[2];
            double t = ((l2[0] - l1[0]) * l2[3] - (l2[1] - l1[1]) * l2[2]) / den;
            r[i] = new[] { l1[0] + l1[2] * t, l1[1] + l1[3] * t };
        }
        return r;
    }
    static double[][] StepFrame() { return Quad(0.050, 0.100, 0.850, 0.150); }
    static double[][] StepPlate() { return Quad(0.055, 0.095, 0.845, 0.145); }
    static double[][] StepLeg(double u, int sgnU, double hwAt) { double v = -hwAt + 0.006, a = 0.050, t = 0.006; return new[] { new[] { u, v }, new[] { u + sgnU * a, v }, new[] { u + sgnU * a, v + t }, new[] { u + sgnU * t, v + t }, new[] { u + sgnU * t, v + a }, new[] { u, v + a } }; }
    static double[][] StepBracket() { return new[] { new[] { 0.0, -0.125 }, new[] { 0.050, -0.125 }, new[] { 0.050, -0.119 }, new[] { 0.006, -0.119 }, new[] { 0.006, 0.119 }, new[] { 0.050, 0.119 }, new[] { 0.050, 0.125 }, new[] { 0.0, 0.125 } }; }
    static double StairPitch(Stair st) { return st.Rise / 1000 * 360 / st.DA; }
    static double StairAngle(Stair st, double z) { return (st.A0 + st.DA * (z - st.Bottom) * 1000 / st.Rise) * Math.PI / 180; }
    static double StairTop(Stair st) { return st.Bottom + (st.N - 1) * st.Rise / 1000; }
    static int StairPosts(Stair st) { int k = 0; for (int i = 0; i < st.N; i++) if (i % 2 == 0 || i == st.N - 1) k++; return k; }
    static double ShellR(Data d, double z) { double lo = double.MaxValue, hi = double.MinValue; foreach (Zone q in d.Zones) { lo = Math.Min(lo, q.ElBottom); hi = Math.Max(hi, q.ElTop); } return OuterR(d.Zones, Math.Max(lo, Math.Min(hi, z))); }
    // rail runs between shell zone joints (each one radius change rate), in step elevations
    static List<double[]> StairRuns(Data d)
    {
        Stair st = d.Stair; double a = st.Bottom, b = StairTop(st);
        var cuts = new List<double> { a };
        foreach (Zone z in d.Zones) if (z.ElBottom > a + 1e-6 && z.ElBottom < b - 1e-6) cuts.Add(z.ElBottom);
        cuts.Sort();
        cuts.Add(b);
        var r = new List<double[]>();
        for (int i = 0; i + 1 < cuts.Count; i++) r.Add(new[] { cuts[i], cuts[i + 1] });
        return r;
    }
    static double HelixLen(double h, double rm, double p) { return h * Math.Sqrt(1 + Sq(2 * Math.PI * rm / p)); }
    public static double StairVolume(Data d)
    {
        Stair st = d.Stair; double p = StairPitch(st);
        double[][] FR = StepFrame(), F6 = Inset(FR, 0.006), F50 = Inset(FR, 0.050);
        double step = PolyArea(StepPlate()) * 0.005 + (PolyArea(FR) - PolyArea(F6)) * 0.050 + (PolyArea(F6) - PolyArea(F50)) * 0.006
            + 2 * PolyArea(StepLeg(0.056, 1, 0.1)) * 0.244 + PolyArea(StepBracket()) * 0.050;
        double v = st.N * step + StairPosts(st) * PipeA(SPostOD, SPostT) * 1.0;
        foreach (double[] run in StairRuns(d))
        {
            double h = run[1] - run[0], rs = (ShellR(d, run[0]) + ShellR(d, run[1])) / 2;
            v += (PipeA(P32, T32) + PipeA(SMidOD, SMidT)) * HelixLen(h, rs + SPostU, p) + SToeH * SToeT * HelixLen(h, rs + SOutU + SToeT / 2, p);
        }
        return v;
    }
    static ModelDoc2 BuildStaircase(ISldWorks sw, string template, Data d, string file, out double mass, out double volume)
    {
        Stair st = d.Stair;
        var doc = (ModelDoc2)sw.NewDocument(template, 0, 0, 0);
        if (doc == null) throw new Exception("SOLIDWORKS could not create a new part from " + template);
        Quiet(doc, true);
        List<Feature> planes = Planes(doc);
        doc.FeatureManager.InsertWeldmentFeature();
        doc.ClearSelection2(true);
        if (!planes[0].Select2(false, 0) || !planes[2].Select2(true, 0)) throw new Exception("Could not select the Front and Right planes.");
        if (!doc.InsertAxis2(true)) throw new Exception("Could not create the stack axis.");
        Feature axis = Last(doc);
        axis.Name = "Stack axis";
        Feature front = planes[0];
        doc.ClearSelection2(true);
        front.Select2(false, 0);
        doc.SketchManager.InsertSketch(true);
        Frame fr = ReadFrame(doc.SketchManager);
        doc.SketchManager.InsertSketch(true);
        { Feature e0 = Last(doc); if (e0 != null && e0.GetTypeName2() == "ProfileFeature") Delete(doc, e0); }
        int up = 0; for (int k = 1; k < 3; k++) if (Math.Abs(fr.Up[k]) > Math.Abs(fr.Up[up])) up = k;

        // ---- step 1 (the lowest), drawn in level sketches in its own position ----
        double z0 = st.Bottom, th0 = StairAngle(st, z0), r0 = ShellR(d, z0);
        double[][] FR = StepFrame(), F6 = Inset(FR, 0.006), F50 = Inset(FR, 0.050);
        // draw one step (and its post if asked) at elevation z, angle th, shell radius r; returns the body names
        Func<double, double, double, bool, int, List<string>> drawStep = delegate (double z, double th, double r, bool withPost, int no)
        {
            Func<SketchManager, double[][], double[][]> toSk = delegate (SketchManager sk, double[][] q)
            {
                double ar = SketchAngle(sk, At(fr, 1, th, 0)), at = SketchAngle(sk, At(fr, 1, th + Math.PI / 2, 0));
                var o = new double[q.Length][];
                for (int i = 0; i < q.Length; i++) o[i] = new[] { (r + q[i][0]) * Math.Cos(ar) + q[i][1] * Math.Cos(at), (r + q[i][0]) * Math.Sin(ar) + q[i][1] * Math.Sin(at) };
                return o;
            };
            Action<SketchManager, double[][]> poly = delegate (SketchManager sk, double[][] q)
            {
                double[][] o = toSk(sk, q);
                for (int i = 0; i < o.Length; i++) sk.CreateLine(o[i][0], o[i][1], 0, o[(i + 1) % o.Length][0], o[(i + 1) % o.Length][1], 0);
            };
            var names = new List<string>();
            Action<Feature> keep = delegate (Feature f) { foreach (Body2 b in BodiesOf(f)) names.Add(b.Name); };
            string sfx = no > 1 ? " " + no : "";
            keep(ExtrudeAt(doc, planes[1], z, 0.005, false, "Step plate" + sfx, delegate (SketchManager sk) { poly(sk, StepPlate()); }, up));
            keep(ExtrudeAt(doc, planes[1], z - 0.005, 0.050, false, "Step frame web" + sfx, delegate (SketchManager sk) { poly(sk, FR); poly(sk, F6); }, up));
            keep(ExtrudeAt(doc, planes[1], z - 0.005, 0.006, false, "Step frame flange" + sfx, delegate (SketchManager sk) { poly(sk, F6); poly(sk, F50); }, up));
            keep(ExtrudeAt(doc, planes[1], z - 0.011, 0.244, false, "Step leg" + sfx, delegate (SketchManager sk) { poly(sk, StepLeg(0.056, 1, 0.1 + 0.006 * 0.05 / 0.8)); poly(sk, StepLeg(0.844, -1, 0.15 - 0.006 * 0.05 / 0.8)); }, up));
            keep(ExtrudeAt(doc, planes[1], z - 0.005, 0.050, false, "Step bracket" + sfx, delegate (SketchManager sk) { poly(sk, StepBracket()); }, up));
            if (withPost)
                keep(ExtrudeAt(doc, planes[1], z, 1.0, true, "Rail post" + sfx, delegate (SketchManager sk)
                {
                    double[] c = toSk(sk, new[] { new[] { SPostU, 0.0 } })[0];
                    sk.CreateCircleByRadius(c[0], c[1], 0, SPostOD / 2); sk.CreateCircleByRadius(c[0], c[1], 0, SPostOD / 2 - SPostT);
                }, up));
            return names;
        };
        List<string> step1 = drawStep(z0, th0, r0, true, 1);
        var parts = new List<string>(); var postNames = new List<string>();
        foreach (string nm in step1) (nm.StartsWith("Rail post") ? postNames : parts).Add(nm);

        // ---- the other steps: Move/Copy of step 1, rotated about the axis and raised (and moved out on a cone) ----
        // The rotation sense, whether SOLIDWORKS rotates before or after translating and how it takes the translation
        // are found on the first copy (step 1's plate centre, measured, must land where it should) and kept. If no way
        // works, every step is drawn in its place instead (slower, same result).
        Body2 plate1 = null;
        foreach (object o in (object[])((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, false)) { var b = (Body2)o; if (b.Name == parts[0]) plate1 = b; }
        double[] pc1 = (double[])plate1.GetMassProperties(1);
        double plateVol = pc1[3], pcE = Elev(fr, pc1), pcA = PlanAngle(fr, pc1);
        double[] pcv = Sub(pc1, fr.O); double pcU = Dot(pcv, fr.Up) / Dot(fr.Up, fr.Up);
        double pcR = Math.Sqrt(Math.Max(0, Dot(pcv, pcv) - pcU * pcU * Dot(fr.Up, fr.Up)));
        Func<double, double, double, double[]> plateCentre = delegate (double dz, double dth, double dr) { return At(fr, pcR + dr, pcA + dth, pcE + dz); };
        int sense = 0, order = 0, tmode = -1; bool orderKnown = false, copyWorks = true;
        string diag = "";
        var known = new HashSet<string>();
        foreach (object o in (object[])((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, false)) known.Add(((Body2)o).Name);
        Func<List<string>, double, double, double, int, int, int, List<Body2>> copy = null;
        copy = delegate (List<string> names, double dz, double dth, double dr, int sg, int ord, int tm)
        {
            doc.ClearSelection2(true);
            int sel = 0;
            foreach (object o in (object[])((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, false))
            { var b = (Body2)o; if (names.Contains(b.Name) && b.Select2(true, null)) sel++; }
            double[] dirR = At(fr, 1, ord == 0 ? th0 + dth : th0, 0), o0 = At(fr, 0, 0, 0);
            var t = new double[3];
            for (int k = 0; k < 3; k++) t[k] = fr.Up[k] / Math.Sqrt(Dot(fr.Up, fr.Up)) * dz + (dirR[k] - o0[k]) * dr;
            var ang = new double[3]; ang[up] = sg * dth * Math.Sign(fr.Up[up]);
            double tl = Math.Sqrt(Dot(t, t)), td = tm == 0 ? 0 : tl;
            if (tm == 1 && tl > 0) for (int k = 0; k < 3; k++) t[k] /= tl;
            Feature mc = doc.FeatureManager.InsertMoveCopyBody2(t[0], t[1], t[2], td, o0[0], o0[1], o0[2], ang[0], ang[1], ang[2], true, 1);
            if (mc == null)   // some versions want the bodies selected with mark 1
            {
                doc.ClearSelection2(true);
                var sd = (SelectData)((SelectionMgr)doc.SelectionManager).CreateSelectData();
                sd.Mark = 1;
                foreach (object o in (object[])((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, false))
                { var b = (Body2)o; if (names.Contains(b.Name)) b.Select2(true, sd); }
                mc = doc.FeatureManager.InsertMoveCopyBody2(t[0], t[1], t[2], td, o0[0], o0[1], o0[2], ang[0], ang[1], ang[2], true, 1);
            }
            var made = new List<Body2>();
            lastMoveCopy = mc;
            if (mc == null) { diag += " [" + sg + ord + tm + ": no feature, " + sel + " selected]"; return made; }
            foreach (object o in (object[])((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, false))
            { var b = (Body2)o; if (!known.Contains(b.Name)) made.Add(b); }
            return made;
        };
        for (int i = 1; i < st.N; i++)
        {
            if (i % 10 == 0) { Log(" staircase step " + (i + 1) + " of " + st.N); Breathe(sw); }
            double z = st.Bottom + i * st.Rise / 1000, th = StairAngle(st, z), dth = th - th0, dr = ShellR(d, z) - r0;
            bool needPost = i % 2 == 0 || i == st.N - 1;
            if (!copyWorks) { foreach (string nm in drawStep(z, th, ShellR(d, z), needPost, i + 1)) known.Add(nm); continue; }
            List<Body2> made = null; bool ok = false;
            foreach (int sg in sense != 0 ? new[] { sense } : new[] { 1, -1 })
            {
                foreach (int ord in orderKnown ? new[] { order } : new[] { 0, 1 })
                {
                    foreach (int tm in tmode >= 0 ? new[] { tmode } : new[] { 0, 1, 2 })
                    {
                        made = copy(parts, z - z0, dth, dr, sg, ord, tm);
                        Body2 pl = null;
                        foreach (Body2 b in made) { double[] mp = (double[])b.GetMassProperties(1); if (Math.Abs(mp[3] / plateVol - 1) < 1e-3) pl = b; }
                        if (pl != null)
                        {
                            double[] mp = (double[])pl.GetMassProperties(1), want = plateCentre(z - z0, dth, dr);
                            double off = Math.Sqrt(Sq(mp[0] - want[0]) + Sq(mp[1] - want[1]) + Sq(mp[2] - want[2]));
                            if (off < 0.002) { ok = true; sense = sg; order = ord; tmode = tm; break; }
                            diag += " [" + sg + ord + tm + ": off " + F(off * 1000, 0) + " mm]";
                        }
                        else if (lastMoveCopy != null) diag += " [" + sg + ord + tm + ": " + made.Count + " new bodies, no plate]";
                        if (lastMoveCopy != null) Delete(doc, lastMoveCopy);
                        lastMoveCopy = null;
                    }
                    if (ok) break;
                }
                if (ok) break;
            }
            if (!ok)
            {
                if (sense != 0) throw new Exception("Could not place step " + (i + 1) + " of the staircase by copying step 1:" + diag);
                copyWorks = false;   // copying does not work here: draw this and every further step in place
                stairNote = "steps drawn one by one (copying gave" + diag + ")";
                foreach (string nm in drawStep(z, th, ShellR(d, z), needPost, i + 1)) known.Add(nm);
                continue;
            }
            if (Math.Abs(dr) > 1e-3) orderKnown = true;   // rotate-then-move and move-then-rotate differ only when the step moves out
            foreach (Body2 b in made) known.Add(b.Name);
            if (needPost)
            {
                List<Body2> mp2 = copy(postNames, z - z0, dth, dr, sense, order, tmode);
                if (mp2.Count == 0) throw new Exception("Could not copy the rail post to step " + (i + 1) + "." + diag);
                foreach (Body2 b in mp2) known.Add(b.Name);
            }
        }

        // ---- rails and toe flat: helices through the post centres / outside the step ends, one run per shell zone ----
        double p = StairPitch(st);
        int runNo = 0;
        foreach (double[] run in StairRuns(d))
        {
            runNo++;
            double za = run[0], zb = run[1], ra = ShellR(d, za), rb = ShellR(d, zb), rm = (ra + rb) / 2;
            var specs = new[] {
                new { name = "Top rail", dz = 1.0 - P32 / 2, du = SPostU, od = P32, t = T32, toe = false },
                new { name = "Mid rail", dz = 0.5, du = SPostU, od = SMidOD, t = SMidT, toe = false },
                new { name = "Toe flat", dz = 0.0, du = SOutU, od = 0.0, t = 0.0, toe = true } };
            foreach (var sp in specs)
            {
                string nm = sp.name + " " + runNo;
                double rr = rm + sp.du + (sp.toe ? SToeT / 2 : 0), cosA = 2 * Math.PI * rr / Math.Sqrt(p * p + Sq(2 * Math.PI * rr));
                Feature circ = LevelCircle(doc, planes[1], fr, za + sp.dz, ra + sp.du, nm);
                Feature hx = MakeHelix(doc, circ, fr, za + sp.dz, zb + sp.dz, ra + sp.du, rb + sp.du, p, StairAngle(st, za), nm + " helix");
                double th = StairAngle(st, za);
                OpenAxialSketch(doc, front, axis, fr, th, nm);
                SketchManager ps = doc.SketchManager;
                ps.AddToDB = true;
                if (sp.toe)
                    PolyModel(ps, new[] { At(fr, ra + sp.du, th, za), At(fr, ra + sp.du + SToeT, th, za), At(fr, ra + sp.du + SToeT, th, za + SToeH / cosA), At(fr, ra + sp.du, th, za + SToeH / cosA) });
                else
                    foreach (double R in new[] { sp.od / 2, sp.od / 2 - sp.t })
                    {
                        double[] c = ToSketch(ps, At(fr, ra + sp.du, th, za + sp.dz)), mj = ToSketch(ps, At(fr, ra + sp.du, th, za + sp.dz + R / cosA)), mn = ToSketch(ps, At(fr, ra + sp.du + R, th, za + sp.dz));
                        ps.CreateEllipse(c[0], c[1], 0, mj[0], mj[1], 0, mn[0], mn[1], 0);
                    }
                ps.AddToDB = false;
                Feature prof = CloseSketch(doc, nm + " profile");
                doc.ClearSelection2(true);
                prof.Select2(false, 1);
                hx.Select2(true, 4);
                Feature sweep = doc.FeatureManager.InsertProtrusionSwept4(false, false, (int)swTwistControlType_e.swTwistControlFollowPath, false, false, 0, 0,
                    false, 0, 0, 0, 0, false, true, true, 0, true, false, 0, 0);
                if (sweep == null) throw new Exception("SOLIDWORKS could not sweep the " + nm.ToLower() + " of the staircase.");
                sweep.Name = nm;
                foreach (Body2 b in BodiesOf(sweep)) b.Name = sp.name + "#" + runNo;
                doc.ClearSelection2(true); circ.Select2(false, 0); doc.BlankSketch();
                doc.ClearSelection2(true); prof.Select2(false, 0); doc.BlankSketch();
                doc.ClearSelection2(true); hx.Select2(false, 0); doc.BlankRefGeom();
                doc.ClearSelection2(true);
            }
        }

        string cfg = doc.ConfigurationManager.ActiveConfiguration.Name;
        SetMaterial(sw, (PartDoc)doc, cfg, d);
        var info = new Dictionary<string, string[]>();
        info["Step plate"] = new[] { "Step chequered plate", "790 x 290/190 x 5 THK" };
        info["Step frame web"] = new[] { "Step frame (ISA 50 x 6, bent) - web", "ISA 50 x 6 x 2200 LG. (cut to suit)" };
        info["Step frame flange"] = new[] { "Step frame (ISA 50 x 6, bent) - flange", "with the web above" };
        info["Step leg"] = new[] { "Step leg", "ISA 50 x 6 x 244 LG." };
        info["Step bracket"] = new[] { "Step bracket", "PL 6 THK, 50 W x 350 LG. (bent 50-250-50)" };
        info["Rail post"] = new[] { "Rail post", "40 NB (M) x 1000 LG. (IS 1239)" };
        info["Top rail"] = new[] { "Top rail", "32 NB (M) pipe, wound (IS 1239)" };
        info["Mid rail"] = new[] { "Middle rail", "25 NB (M) pipe, wound (IS 1239)" };
        info["Toe flat"] = new[] { "Toe flat", "150 x 6 flat, wound" };
        DescribeCutList(doc, info, d.Density);
        CustomPropertyManager pp = doc.Extension.get_CustomPropertyManager("");
        Prop(pp, "Description", "Spiral staircase, " + st.N + " steps at " + Mm(st.Rise) + " rise, EL " + F(st.Bottom, 3) + " to " + F(StairTop(st), 3) + " m, to Veda A27 1008");
        Prop(pp, "Design", d.Name);
        Prop(pp, "Material", d.Material);
        Prop(pp, "Made by", "Stack Studio");
        doc.ForceRebuild3(false);
        doc.ClearSelection2(true);
        doc.ShowNamedView2("", (int)swStandardViews_e.swIsometricView);
        Quiet(doc, false);
        doc.ViewZoomtofit2();
        var mpp = (MassProperty)doc.Extension.CreateMassProperty();
        mass = mpp == null ? 0 : mpp.Mass;
        volume = mpp == null ? 0 : mpp.Volume;
        Prop(pp, "Weight", F(mass, 1) + " kg");
        int errors = 0, warnings = 0;
        if (!doc.Extension.SaveAs3(file, (int)swSaveAsVersion_e.swSaveAsCurrentVersion,
            (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings))
            throw new Exception("SOLIDWORKS could not save " + file + " (error code " + errors + "). Is a file of that name open in SOLIDWORKS?");
        return doc;
    }
    static Feature lastMoveCopy;
    static string stairNote = "";

    // ---------------- Helical strakes ----------------
    // One part with every rail piece as its own body: each piece is a flat bar standing radially on the shell, swept
    // along a helix of the strake pitch that starts on the shell at the bottom of the piece. The profile is drawn in
    // the plane through the axis, w wide and t / cos(helix angle at mid-width) high, so the bar's true thickness is t;
    // its volume is then w t L exactly (L = centre-line length), which is what the check compares against.
    static double StrakeAngle(Strakes s, double z, int k)   // radians from Ex towards En
    {
        return (s.A0 + 360.0 * k / s.Rails + 360.0 * (z - s.From) * 1000 / s.Pitch) * Math.PI / 180;
    }
    static double StrakePieceVolume(Strakes s, double[] q)
    {
        double h = q[1] - q[0], rm = (q[2] + q[3]) / 4000 + s.Width / 2000, p = s.Pitch / 1000;
        return s.Width / 1000 * s.T / 1000 * h * Math.Sqrt(1 + Sq(2 * Math.PI * rm / p));
    }
    public static double StrakeVolume(Data d)
    {
        double v = 0;
        foreach (double[] q in d.Strakes.Pieces) v += d.Strakes.Rails * StrakePieceVolume(d.Strakes, q);
        return v;
    }
    static double Dot(double[] a, double[] b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    static double Elev(Frame fr, double[] m) { double[] v = Sub(m, fr.O); return Dot(v, fr.Up) / Dot(fr.Up, fr.Up); }
    static double PlanAngle(Frame fr, double[] m) { double[] v = Sub(m, fr.O); return Math.Atan2(Dot(v, fr.En) / Dot(fr.En, fr.En), Dot(v, fr.Ex) / Dot(fr.Ex, fr.Ex)); }
    static double Wrap(double a) { while (a > Math.PI) a -= 2 * Math.PI; while (a <= -Math.PI) a += 2 * Math.PI; return a; }
    // Start, middle and end points of a helix feature, in model coordinates.
    static double[][] HelixPoints(Feature hx)
    {
        var rc = hx.GetSpecificFeature2() as ReferenceCurve;
        if (rc == null) return null;
        var e = rc.GetFirstSegment() as Edge;
        if (e == null) return null;
        var cp = (double[])e.GetCurveParams2();
        var c = (Curve)e.GetCurve();
        var mid = (double[])c.Evaluate2((cp[6] + cp[7]) / 2, 0);
        return new[] { new[] { cp[0], cp[1], cp[2] }, new[] { mid[0], mid[1], mid[2] }, new[] { cp[3], cp[4], cp[5] } };
    }
    static Feature StrakeHelix(ModelDoc2 doc, Feature circleSketch, Frame fr, Strakes s, double[] q, int k, string name)
    {
        return MakeHelix(doc, circleSketch, fr, q[0], q[1], q[2] / 2000, q[3] / 2000, s.Pitch / 1000, StrakeAngle(s, q[0], k), name);
    }
    // Helix from the circle sketch (radius r0 on the level plane at z0) up to z1, radius r1 there (tapered if different),
    // pitch p, angle growing from Ex towards En going up, starting at plan angle want (radians). Checked on the curve.
    static Feature MakeHelix(ModelDoc2 doc, Feature circleSketch, Frame fr, double z0, double z1, double r0, double r1, double p, double want, string name)
    {
        double h = z1 - z0;
        bool tapered = Math.Abs(r1 - r0) > 1e-5, outward = r1 > r0;
        double taper = tapered ? Math.Atan(Math.Abs(r1 - r0) / h) : 0;
        string seen = "";
        foreach (bool rev in new[] { false, true })
            foreach (bool cw in new[] { false, true })
            {
                // pass 0 at start angle 0 and pass 1 at 0.5 show how the start angle moves the helix (units and sense);
                // pass 2 puts it where it is wanted
                double sa = 0, phi0 = 0, ratio = 0;
                for (int pass = 0; pass < 3; pass++)
                {
                    doc.ClearSelection2(true);
                    circleSketch.Select2(false, 0);
                    doc.InsertHelix(rev, cw, tapered, outward, (int)swHelixDefinedBy_e.swHelixDefinedByHeightAndPitch, h, p, 0, taper, sa);
                    Feature hx = Last(doc);
                    if (hx == null || hx == circleSketch || hx.GetTypeName2() == "ProfileFeature") { seen += " [no helix]"; break; }
                    double[][] pts = HelixPoints(hx);
                    if (pts == null) { Delete(doc, hx); seen += " [no curve]"; break; }
                    int lo = Elev(fr, pts[0]) <= Elev(fr, pts[2]) ? 0 : 2;
                    double zl = Elev(fr, pts[lo]), zh = Elev(fr, pts[2 - lo]);
                    if (Math.Abs(zl - z0) > 1e-4 || Math.Abs(zh - z1) > 1e-4) { Delete(doc, hx); seen += " [EL " + F(zl, 3) + "-" + F(zh, 3) + "]"; break; }
                    // handedness: going up, the angle must grow (Ex towards En) at 2 pi per pitch
                    double zm = Elev(fr, pts[1]), phi = PlanAngle(fr, pts[lo]);
                    double turn = Wrap(PlanAngle(fr, pts[1]) - phi), wantTurn = Wrap(2 * Math.PI * (zm - z0) / p);
                    if (Math.Abs(Wrap(turn - wantTurn)) > 0.02) { Delete(doc, hx); seen += " [hand]"; break; }
                    double off = Wrap(want - phi);
                    if (Math.Abs(off) < 2e-3) { hx.Name = name; return hx; }
                    Delete(doc, hx);
                    if (pass == 0) { phi0 = phi; sa = 0.5; }
                    else if (pass == 1)
                    {
                        ratio = Wrap(phi - phi0) / 0.5;   // about +-1 if radians, +-0.0175 if degrees
                        if (Math.Abs(ratio) < 1e-4) { seen += " [start angle has no effect]"; break; }
                        sa = Wrap(want - phi0) / ratio;
                        if (sa < 0) sa += 2 * Math.PI / Math.Abs(ratio);
                    }
                    else seen += " [start " + F(phi * 180 / Math.PI, 1) + " deg, wanted " + F(want * 180 / Math.PI, 1) + "]";
                }
            }
        throw new Exception("Could not make the helix for " + name + " (SOLIDWORKS gave" + seen + ").");
    }
    // Sketch with one circle of radius r about the stack axis on a level plane at z (side of the Top plane checked).
    static Feature LevelCircle(ModelDoc2 doc, Feature top, Frame fr, double z, double r, string name)
    {
        foreach (int flip in new[] { 0, (int)swRefPlaneReferenceConstraints_e.swRefPlaneReferenceConstraint_OptionFlip })
        {
            Feature plane = LevelPlane(doc, top, z, flip, name + " plane");
            doc.ClearSelection2(true);
            SelectPlane(doc, plane);
            SketchManager sk = doc.SketchManager;
            sk.InsertSketch(true);
            double[] c0 = ToSketch(sk, At(fr, 0, 0, z));
            if (Math.Abs(c0[2]) < 1e-6)
            {
                sk.AddToDB = true;
                sk.CreateCircleByRadius(c0[0], c0[1], 0, r);
                sk.AddToDB = false;
                return CloseSketch(doc, name + " path");
            }
            sk.InsertSketch(true);
            Feature e1 = Last(doc); if (e1 != null && e1.GetTypeName2() == "ProfileFeature") Delete(doc, e1);
            if (plane != top) Delete(doc, plane);
        }
        throw new Exception("Could not make the plane at EL " + F(z, 3) + " for " + name + ".");
    }
    static ModelDoc2 BuildStrakes(ISldWorks sw, string template, Data d, string file, out double mass, out double volume)
    {
        Strakes s = d.Strakes;
        var doc = (ModelDoc2)sw.NewDocument(template, 0, 0, 0);
        if (doc == null) throw new Exception("SOLIDWORKS could not create a new part from " + template);
        Quiet(doc, true);
        List<Feature> planes = Planes(doc);
        doc.FeatureManager.InsertWeldmentFeature();
        doc.ClearSelection2(true);
        if (!planes[0].Select2(false, 0) || !planes[2].Select2(true, 0)) throw new Exception("Could not select the Front and Right planes.");
        if (!doc.InsertAxis2(true)) throw new Exception("Could not create the stack axis.");
        Feature axis = Last(doc);
        axis.Name = "Stack axis";
        Feature front = planes[0];
        doc.ClearSelection2(true);
        front.Select2(false, 0);
        doc.SketchManager.InsertSketch(true);
        Frame fr = ReadFrame(doc.SketchManager);
        doc.SketchManager.InsertSketch(true);
        { Feature e0 = Last(doc); if (e0 != null && e0.GetTypeName2() == "ProfileFeature") Delete(doc, e0); }
        var info = new Dictionary<string, string[]>();
        double p = s.Pitch / 1000, w = s.Width / 1000;
        int segNo = 0;
        for (int j = 0; j < s.Pieces.Count; j++)
        {
            double[] qp = s.Pieces[j];
            // made as segments of about a quarter turn, as the shop cuts them: each a flat ring sector twisted onto the shell
            int nSeg = Math.Max(1, (int)Math.Ceiling((qp[1] - qp[0]) / (p / 4) - 1e-6));
            for (int m = 0; m < nSeg; m++)
            {
                double za = qp[0] + (qp[1] - qp[0]) * m / nSeg, zb2 = qp[0] + (qp[1] - qp[0]) * (m + 1) / nSeg;
                double oda = qp[2] + (qp[3] - qp[2]) * m / nSeg, odb = qp[2] + (qp[3] - qp[2]) * (m + 1) / nSeg;
                double[] q = { za, zb2, oda, odb };
                segNo++;
                double z0 = q[0], r0 = q[2] / 2000, rm = (q[2] + q[3]) / 4000 + w / 2;
                double cosA = 2 * Math.PI * rm / Math.Sqrt(p * p + Sq(2 * Math.PI * rm)), tv = s.T / 1000 / cosA;
                string key = "Strake segment " + segNo;
                for (int k = 0; k < s.Rails; k++)
                {
                    string name = key + " rail " + (k + 1);
                    Feature circ = LevelCircle(doc, planes[1], fr, z0, r0, name);
                    Feature hx = StrakeHelix(doc, circ, fr, s, q, k, name + " helix");
                    double th = StrakeAngle(s, z0, k);
                    OpenAxialSketch(doc, front, axis, fr, th, name);
                    SketchManager ps = doc.SketchManager;
                    ps.AddToDB = true;
                    PolyModel(ps, new[] { At(fr, r0, th, z0 - tv / 2), At(fr, r0 + w, th, z0 - tv / 2), At(fr, r0 + w, th, z0 + tv / 2), At(fr, r0, th, z0 + tv / 2) });
                    ps.AddToDB = false;
                    Feature prof = CloseSketch(doc, name + " profile");
                    doc.ClearSelection2(true);
                    prof.Select2(false, 1);
                    hx.Select2(true, 4);
                    Feature sweep = doc.FeatureManager.InsertProtrusionSwept4(false, false, (int)swTwistControlType_e.swTwistControlFollowPath, false, false, 0, 0,
                        false, 0, 0, 0, 0, false, true, true, 0, true, false, 0, 0);
                    if (sweep == null) throw new Exception("SOLIDWORKS could not sweep " + name + " along its helix.");
                    sweep.Name = name;
                    double want = StrakePieceVolume(s, q), got = 0;
                    foreach (Body2 b in BodiesOf(sweep)) { b.Name = key + "#" + (k + 1); got += ((double[])b.GetMassProperties(1))[3]; }
                    if (Math.Abs(got / want - 1) > 0.02) throw new Exception(name + " came out at " + F(got * 1e6, 0) + " cm3 against " + F(want * 1e6, 0) + " cm3 wanted.");
                    doc.ClearSelection2(true); circ.Select2(false, 0); doc.BlankSketch();
                    doc.ClearSelection2(true); prof.Select2(false, 0); doc.BlankSketch();
                    doc.ClearSelection2(true); hx.Select2(false, 0); doc.BlankRefGeom();
                    doc.ClearSelection2(true);
                }
                // flat blank: the inner and outer edges are helices of lengths Li, Lo over the same rise; laid flat the
                // segment is a ring sector with inner radius ri = W Li / (Lo - Li), outer ri + W, angle Li / ri
                double Ri = (q[2] + q[3]) / 4000, Ro = Ri + w, phi = 2 * Math.PI * (q[1] - q[0]) / p, dz = q[1] - q[0];
                double Li = Math.Sqrt(Sq(Ri * phi) + dz * dz), Lo = Math.Sqrt(Sq(Ro * phi) + dz * dz);
                double ri = w * Li / (Lo - Li), ro = ri + w, alpha = Li / ri * 180 / Math.PI;
                info[key] = new[] { "Helical strake segment, EL " + F(q[0], 3) + " to " + F(q[1], 3) + " m (" + s.Rails + " rails, " + F(phi * 180 / Math.PI, 0) + "° of turn)",
                    "FLAT " + Mm(s.Width) + " x " + Mm(s.T) + " THK; flat blank: ring sector R" + Mm(ri * 1000) + " / R" + Mm(ro * 1000) + " x " + F(alpha, 1) + "°, inner edge " + Mm(Li * 1000) + " LG" };
                Log("  " + key + ": EL " + F(q[0], 3) + "-" + F(q[1], 3) + ", flat blank R" + Mm(ri * 1000) + "/R" + Mm(ro * 1000) + " x " + F(alpha, 1) + " deg");
            }
        }
        string cfg = doc.ConfigurationManager.ActiveConfiguration.Name;
        SetMaterial(sw, (PartDoc)doc, cfg, d);
        DescribeCutList(doc, info, d.Density);
        CustomPropertyManager pp = doc.Extension.get_CustomPropertyManager("");
        Prop(pp, "Description", "Helical strakes, " + s.Rails + " rails " + Mm(s.Width) + " x " + Mm(s.T) + ", pitch " + Mm(s.Pitch) + ", IS 6533-2 Annex A");
        Prop(pp, "Design", d.Name);
        Prop(pp, "Material", d.Material);
        Prop(pp, "Made by", "Stack Studio");
        doc.ForceRebuild3(false);
        doc.ClearSelection2(true);
        doc.ShowNamedView2("", (int)swStandardViews_e.swIsometricView);
        Quiet(doc, false);
        doc.ViewZoomtofit2();
        var mp = (MassProperty)doc.Extension.CreateMassProperty();
        mass = mp == null ? 0 : mp.Mass;
        volume = mp == null ? 0 : mp.Volume;
        Prop(pp, "Weight", F(mass, 1) + " kg");
        int errors = 0, warnings = 0;
        if (!doc.Extension.SaveAs3(file, (int)swSaveAsVersion_e.swSaveAsCurrentVersion,
            (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings))
            throw new Exception("SOLIDWORKS could not save " + file + " (error code " + errors + "). Is a file of that name open in SOLIDWORKS?");
        return doc;
    }

    // ---------------- Cage ladder ----------------
    // Veda standard A23 1067: stiles ISA 75 x 75 x 5; rungs 20 NB(M) x 450 LG at 300; brackets ISA 75 x 75 x 5 x 300 LG
    // to the shell at 1500 (each stile); cage hoops ISF 50 x 6 x 1950 LG, cage verticals ISF 50 x 6 (3 nos).
    // Layout rules used here (the drawing gives the members, not every set-out, so these are stated for Veda to
    // confirm): ladder on the 0 deg line (between two platform brackets); rung centre line 300 mm (bracket length)
    // outside the largest shell radius on the ladder run; stiles' radial legs on the rung ends (450 apart); hoops
    // = two 425 legs + a half circle of 350 radius (1950 developed length, the A23 1067 hoop), first hoop 2400 above
    // the ladder bottom, then at most 900 apart up to the top; verticals at the hoop front and +/- 60 deg.
    // EL from Stack Studio (ladder bottom and top); at a top platform the stiles go on 1.1 m above its deck as hand-holds.
    const double LegL = 0.075, LegT = 0.005, RungL = 0.450, RungPitch = 0.300, BrPitch = 1.5, StandOff = 0.300;
    const double HoopLeg = 0.425, HoopR = 0.350, FlatW = 0.050, FlatT = 0.006, CageStart = 2.4, HoopMax = 0.9;
    public class LadderLayout { public double Rl, H; public List<double> Rungs = new List<double>(), Brackets = new List<double>(), Hoops = new List<double>(); public double CageBottom; }
    // Ladder flights, staggered at each platform (Veda practice): the flight below a platform comes up through an opening
    // in the deck on one side, its stiles 1.1 m above the deck as hand-holds; the flight above starts on the deck on the
    // other side. Flights alternate +/- FlightOff from the ladder line. Each: bottom, top, cage top, angle (rad).
    const double FlightOff = 0.40, HandHold = 1.1;
    public static List<double[]> LadderFlights(Data d)
    {
        var res = new List<double[]>();
        Ladder l = d.Ladder;
        if (l == null) return res;
        var decks = new List<double>();
        foreach (Platform p in d.Platforms) if (!IsPart(p) && p.El > l.Bottom + 2.0 && p.El < l.Top - 1.0) decks.Add(p.El);
        decks.Sort();
        // the deck the ladder lands on at its top (within 1 m below the ladder top): the last flight's cage stops at that
        // deck and its stiles go on 1.1 m above it as hand-holds, as at the intermediate decks
        double land = double.NaN;
        foreach (Platform p in d.Platforms)
            if (!IsPart(p) && p.El >= l.Top - 1.0 && p.El <= l.Top + 0.05 && p.El > l.Bottom + 2.0) land = double.IsNaN(land) ? p.El : Math.Max(land, p.El);
        double lastTop = double.IsNaN(land) ? l.Top : Math.Max(l.Top, land + HandHold), lastCage = double.IsNaN(land) ? l.Top : land;
        if (decks.Count == 0) { res.Add(new[] { l.Bottom, lastTop, lastCage, 0.0 }); return res; }
        double b = l.Bottom;
        for (int i = 0; i <= decks.Count; i++)
        {
            bool last = i == decks.Count;
            double top = last ? lastTop : decks[i] + HandHold, cage = last ? lastCage : decks[i];
            var tmp = new Data(); tmp.Zones = d.Zones; tmp.Ladder = new Ladder { Bottom = b, Top = top, CageTop = cage };
            double rl = LLayout(tmp).Rl;
            res.Add(new[] { b, top, cage, (i % 2 == 0 ? -1 : 1) * FlightOff / rl });
            if (!last) b = decks[i];
        }
        return res;
    }
    // A plan opening cut through every body of a platform: radial r0..r1, half width hw either side of the line at angle
    // th (rad), from z0 to z1. Returns the volume removed.
    static double CutOpening(ModelDoc2 doc, Feature top, Frame fr, int up, double th, double r0, double r1, double hw, double z0, double z1, string name)
    {
        double before = PartSolidVolume(doc);
        // the bodies' names before the cut: a cut renames the bodies it passes through, so they are given back after
        var named = new List<object[]>();
        foreach (object o in (object[])((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, false) ?? new object[0])
        { var b0 = (Body2)o; named.Add(new object[] { b0.Name, BodyCentre(b0) }); }
        Action rename = delegate
        {
            foreach (object o in (object[])((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, false) ?? new object[0])
            {
                var b1 = (Body2)o;
                if (!(b1.Name ?? "").StartsWith(name, StringComparison.Ordinal)) continue;
                double[] c1 = BodyCentre(b1); string best = null; double bd = double.MaxValue;
                foreach (object[] q in named)
                {
                    var c0 = (double[])q[1]; double dd = Math.Sqrt(Sq(c0[0] - c1[0]) + Sq(c0[1] - c1[1]) + Sq(c0[2] - c1[2]));
                    if (dd < bd) { bd = dd; best = (string)q[0]; }
                }
                if (best == null) continue;
                try { b1.Name = best; } catch (Exception) { }
                if (b1.Name != best) bodyAlias[b1.Name] = best;   // SOLIDWORKS keeps the cut's name: the split reads it as the original
            }
        };
        Func<double, double, double[]> P = delegate (double r, double t) { return At(fr, Math.Sqrt(r * r + t * t), th + Math.Atan2(t, r), z0); };
        Feature f = null; string tried = "";
        foreach (bool dir in new[] { false, true })
        {
            OpenLevelSketch(doc, top, fr, z0, name);
            SketchManager sk = doc.SketchManager;
            sk.AddToDB = true;
            PolyModel(sk, new[] { P(r0, -hw), P(r1, -hw), P(r1, hw), P(r0, hw) });
            sk.AddToDB = false;
            Feature skf = CloseSketch(doc, name);
            doc.ClearSelection2(true);
            skf.Select2(false, 0);
            f = doc.FeatureManager.FeatureCut4(true, false, dir, (int)swEndConditions_e.swEndCondBlind, 0, z1 - z0, 0,
                false, false, false, false, 0, 0, false, false, false, false, false, false, true, false, false, false, 0, 0, false, false);
            double removed = before - PartSolidVolume(doc);
            if (f != null && removed > 1e-6) { f.Name = name; rename(); return removed; }
            tried += f == null ? " [none]" : " [" + F(removed * 1e6, 0) + " cm3]";
            if (f != null) Delete(doc, f);
            Delete(doc, skf);
        }
        throw new Exception("Could not cut " + name + tried);
    }
    public static LadderLayout LLayout(Data d)
    {
        var L = new LadderLayout();
        Ladder l = d.Ladder;
        double rmax = 0;
        for (double y = l.Bottom; y <= l.Top + 1e-9; y += 0.1) rmax = Math.Max(rmax, OuterR(d.Zones, Math.Min(y, d.Zones[d.Zones.Count - 1].ElTop)));
        L.Rl = rmax + StandOff;
        L.H = l.Top - l.Bottom;
        double rungTop = double.IsNaN(l.CageTop) ? l.Top - RungPitch / 2 : Math.Min(l.Top - RungPitch / 2, l.CageTop + 0.05);   // no rungs in the hand-holds above a deck
        for (double y = l.Bottom + RungPitch; y <= rungTop + 1e-9; y += RungPitch) L.Rungs.Add(y);
        for (double y = l.Bottom + 0.15; y <= l.Top - 0.15 + 1e-9; y += BrPitch) L.Brackets.Add(y);
        L.CageBottom = l.Bottom + CageStart;
        double ct = double.IsNaN(l.CageTop) ? l.Top : l.CageTop;   // a flight through a platform: cage up to the deck
        if (L.CageBottom < ct - 0.1)
        {
            int n = (int)Math.Ceiling((ct - L.CageBottom) / HoopMax);
            for (int i = 0; i <= n; i++) L.Hoops.Add(L.CageBottom + (ct - FlatW - L.CageBottom) * i / n);
        }
        return L;
    }
    static double LArea() { return (2 * LegL - LegT) * LegT; }
    // Stile section in (radial, tangential) for the stile on side sgn (+1 / -1).
    static double[][] StileRT(double rl, int sgn)
    {
        double r1 = rl - LegL / 2, r2 = rl + LegL / 2, t0 = sgn * RungL / 2, t1 = sgn * (RungL / 2 + LegT), t2 = sgn * (RungL / 2 + LegL);
        return new[] { new[] { r1, t0 }, new[] { r2, t0 }, new[] { r2, t2 }, new[] { r2 - LegT, t2 }, new[] { r2 - LegT, t1 }, new[] { r1, t1 } };
    }
    // Hoop strip (plan) as (radial, tangential) polygon: outer path then inner path back.
    static double[][] HoopRT(double rl)
    {
        var outer = new List<double[]>(); var inner = new List<double[]>();
        double rc = rl + HoopLeg;
        outer.Add(new[] { rl, -HoopR }); inner.Add(new[] { rl, -(HoopR - FlatT) });
        int n = 24;
        for (int i = 0; i <= n; i++)
        {
            double a = -Math.PI / 2 + Math.PI * i / n;
            outer.Add(new[] { rc + HoopR * Math.Cos(a), HoopR * Math.Sin(a) });
            inner.Add(new[] { rc + (HoopR - FlatT) * Math.Cos(a), (HoopR - FlatT) * Math.Sin(a) });
        }
        outer.Add(new[] { rl, HoopR }); inner.Add(new[] { rl, HoopR - FlatT });
        var poly = new List<double[]>(outer);
        for (int i = inner.Count - 1; i >= 0; i--) poly.Add(inner[i]);
        return poly.ToArray();
    }
    // The cage hoop in plan with true arcs (two straight legs and a half circle, 6 thick), so it is a bent flat that
    // SOLIDWORKS turns into sheet metal with one 180 degree bend.
    static void HoopSketch(SketchManager sk, Frame fr, double rl, double y)
    {
        double rc = rl + HoopLeg, R = HoopR, r = HoopR - FlatT;
        Func<double, double, double[]> P = delegate (double a, double b) { return ToSketch(sk, ToModel(fr, new[] { new[] { a, b } }, y)[0]); };
        Action<double[], double[]> line = delegate (double[] p, double[] q) { sk.CreateLine(p[0], p[1], 0, q[0], q[1], 0); };
        Action<double[], double[], double[]> arc = delegate (double[] p, double[] q, double[] m) { sk.Create3PointArc(p[0], p[1], 0, q[0], q[1], 0, m[0], m[1], 0); };
        double[] o1 = P(rl, -R), o2 = P(rc, -R), om = P(rc + R, 0), o3 = P(rc, R), o4 = P(rl, R);
        double[] i4 = P(rl, r), i3 = P(rc, r), im = P(rc + r, 0), i2 = P(rc, -r), i1 = P(rl, -r);
        line(o1, o2); arc(o2, o3, om); line(o3, o4); line(o4, i4); line(i4, i3); arc(i3, i2, im); line(i2, i1); line(i1, o1);
    }
    static void HoopOuter(SketchManager sk, Frame fr, double rl, double y)   // the hoop's outer edge: leg, half circle, leg
    {
        double rc = rl + HoopLeg, R = HoopR;
        Func<double, double, double[]> P = delegate (double a, double b) { return ToSketch(sk, ToModel(fr, new[] { new[] { a, b } }, y)[0]); };
        double[] o1 = P(rl, -R), o2 = P(rc, -R), om = P(rc + R, 0), o3 = P(rc, R), o4 = P(rl, R);
        sk.CreateLine(o1[0], o1[1], 0, o2[0], o2[1], 0);
        sk.Create3PointArc(o2[0], o2[1], 0, o3[0], o3[1], 0, om[0], om[1], 0);
        sk.CreateLine(o3[0], o3[1], 0, o4[0], o4[1], 0);
    }
    static double HoopArea() { return 2 * HoopLeg * FlatT + Math.PI / 2 * (HoopR * HoopR - (HoopR - FlatT) * (HoopR - FlatT)); }
    static double PolyArea(double[][] p)
    {
        double a = 0;
        for (int i = 0; i < p.Length; i++) { double[] u = p[i], w = p[(i + 1) % p.Length]; a += u[0] * w[1] - w[0] * u[1]; }
        return Math.Abs(a) / 2;
    }
    static double[][] VerticalRT(double rl, double ang)   // cage vertical flat inside the hoop at angle ang from the front
    {
        double rc = rl + HoopLeg, r = HoopR - FlatT;
        double c = Math.Cos(ang), s = Math.Sin(ang);
        // flat FlatW wide (tangential to the hoop) x FlatT thick (towards the ladder), inside the hoop
        double[] cp = { rc + r * c, r * s }, nrm = { -c, -s }, tan = { -s, c };
        return new[] {
            new[] { cp[0] + tan[0] * FlatW / 2, cp[1] + tan[1] * FlatW / 2 },
            new[] { cp[0] - tan[0] * FlatW / 2, cp[1] - tan[1] * FlatW / 2 },
            new[] { cp[0] - tan[0] * FlatW / 2 + nrm[0] * FlatT, cp[1] - tan[1] * FlatW / 2 + nrm[1] * FlatT },
            new[] { cp[0] + tan[0] * FlatW / 2 + nrm[0] * FlatT, cp[1] + tan[1] * FlatW / 2 + nrm[1] * FlatT } };
    }
    static readonly double[] CageVerticalAngles = { -Math.PI / 3, 0, Math.PI / 3 };
    public static double[] LadderVolumes(Data d)   // stiles, rungs, brackets, hoops, verticals (m3)
    {
        LadderLayout L = LLayout(d);
        double st = 2 * LArea() * L.H;
        double ru = L.Rungs.Count * PipeA(P20, T20) * RungL;
        double br = 0;
        foreach (double y in L.Brackets) br += 2 * LArea() * ((L.Rl - LegL / 2) - OuterR(d.Zones, y));
        double ho = L.Hoops.Count * HoopArea() * FlatW;
        double ve = L.Hoops.Count > 0 ? CageVerticalAngles.Length * FlatW * FlatT * (L.Hoops[L.Hoops.Count - 1] + FlatW - L.Hoops[0]) : 0;
        return new[] { st, ru, br, ho, ve };
    }
    static double[] AtRT(Frame f, double r, double t, double y) { return At(f, Math.Sqrt(r * r + t * t), Math.Atan2(t, r), y); }
    static double[][] ToModel(Frame f, double[][] rt, double y)
    {
        var m = new double[rt.Length][];
        for (int i = 0; i < rt.Length; i++) m[i] = AtRT(f, rt[i][0], rt[i][1], y);
        return m;
    }

    static ModelDoc2 BuildLadder(ISldWorks sw, string template, Data d, string file, out double mass, out double volume)
    {
        Ladder l = d.Ladder; LadderLayout L = LLayout(d);
        var doc = (ModelDoc2)sw.NewDocument(template, 0, 0, 0);
        if (doc == null) throw new Exception("SOLIDWORKS could not create a new part from " + template);
        Quiet(doc, true);
        FeatureManager fm = doc.FeatureManager;
        List<Feature> planes = Planes(doc);
        fm.InsertWeldmentFeature();
        doc.ClearSelection2(true);
        if (!planes[0].Select2(false, 0) || !planes[2].Select2(true, 0)) throw new Exception("Could not select the Front and Right planes.");
        if (!doc.InsertAxis2(true)) throw new Exception("Could not create the stack axis.");
        Feature axis = Last(doc); axis.Name = "Stack axis";
        Feature front = planes[0];

        // Rungs: circles in the Front plane (the ladder's own plane), extruded both sides by the rung length
        doc.ClearSelection2(true);
        front.Select2(false, 0);
        doc.SketchManager.InsertSketch(true);
        SketchManager sk = doc.SketchManager;
        Frame fr = ReadFrame(sk);
        sk.AddToDB = true;
        foreach (double y in L.Rungs)
        {
            double[] c = ToSketch(sk, At(fr, L.Rl, 0, y));
            sk.CreateCircleByRadius(c[0], c[1], 0, P20 / 2);
            sk.CreateCircleByRadius(c[0], c[1], 0, P20 / 2 - T20);
        }
        sk.AddToDB = false;
        Feature rsk = CloseSketch(doc, "Rungs");
        Feature rungs = ExtrudeMid(doc, rsk, RungL, "Rungs");
        int i0 = 0; foreach (Body2 b in BodiesOf(rungs)) b.Name = "Rung#" + (++i0);
        var rbx = (double[])BodyOf(rungs).GetBodyBox();
        int up = -1;
        double[] upv = fr.Up;
        for (int k = 0; k < 3; k++) if (Math.Abs(upv[k]) > 0.9) up = k;
        if (up < 0) throw new Exception("Could not tell which axis is up.");

        // Stiles: plan sections on a level plane at the ladder bottom, extruded up the full height
        ExtrudeAt(doc, planes[1], l.Bottom, L.H, true, "Stile",
            delegate (SketchManager s2) { PolyModel(s2, ToModel(fr, StileRT(L.Rl, 1), l.Bottom)); PolyModel(s2, ToModel(fr, StileRT(L.Rl, -1), l.Bottom)); }, up);

        // Cage hoops (plan strips, 50 high) and verticals
        // the hoop is a bent flat: one sheet-metal part (base flange on its outer edge: leg, half circle, leg) placed at
        // every hoop level, so it flattens and gives its cut length
        if (L.Hoops.Count > 0)
        {
            double y0h = L.Hoops[0];
            string hf = Path.Combine(Path.GetDirectoryName(file), Path.GetFileNameWithoutExtension(file) + " - Cage hoop.SLDPRT");
            BuildBandPart(sw, template, d, hf, "Cage hoop", "Cage hoop", "ISF " + Mm(FlatW * 1000) + " x " + Mm(FlatT * 1000) + ", 2 x " + Mm(HoopLeg * 1000) + " legs + half circle R " + Mm(HoopR * 1000), y0h, FlatT, FlatW, HoopArea() * FlatW,
                delegate (SketchManager hs, Frame f2) { HoopOuter(hs, f2, L.Rl, y0h); });
            foreach (double y in L.Hoops) extraInst.Add(new Inst(hf, 0, y - y0h));
        }
        foreach (Body2 b in BodyList(doc)) if (b.Name.StartsWith("Cage hoop ")) b.Name = "Cage hoop#" + b.Name.Substring(10);
        if (L.Hoops.Count > 0)
        {
            double y0 = L.Hoops[0], y1 = L.Hoops[L.Hoops.Count - 1] + FlatW;
            ExtrudeAt(doc, planes[1], y0, y1 - y0, true, "Cage vertical",
                delegate (SketchManager s2) { foreach (double a in CageVerticalAngles) PolyModel(s2, ToModel(fr, VerticalRT(L.Rl, a), y0)); }, up);
        }

        // Brackets: angle sections in the plane through the axis square to the ladder (90 deg), one level at a time,
        // extruded from the shell out to the stiles' heels; direction and position checked on the body.
        int bn = 0, lastCombo = -1;
        foreach (double y in L.Brackets)
        {
            double rs = OuterR(d.Zones, y), len = (L.Rl - LegL / 2) - rs;
            OpenAxialSketch(doc, front, axis, fr, Math.PI / 2, "Bracket EL " + F(y, 2));
            SketchManager s3 = doc.SketchManager;
            s3.AddToDB = true;
            foreach (int sgn in new[] { 1, -1 })
            {
                // section in (tangential, elevation): horizontal leg on top, vertical leg on the stile side
                double t0 = sgn * RungL / 2, tl = t0 - sgn * LegL, yt = y + LegL / 2, yb = y - LegL / 2;
                var sec = new[] { new[] { t0, yt }, new[] { tl, yt }, new[] { tl, yt - LegT }, new[] { t0 - sgn * LegT, yt - LegT }, new[] { t0 - sgn * LegT, yb }, new[] { t0, yb } };
                var m = new double[sec.Length][];
                for (int i = 0; i < sec.Length; i++) m[i] = At(fr, sec[i][0], Math.PI / 2, sec[i][1]);
                PolyModel(s3, m);
            }
            s3.AddToDB = false;
            Feature bsk = CloseSketch(doc, "Bracket EL " + F(y, 2));
            double[] want = At(fr, rs + len / 2, 0, y);
            Feature made = null; string tried = "";
            var order = new List<int> { 0, 3, 1, 2 };
            if (lastCombo >= 0) { order.Remove(lastCombo); order.Insert(0, lastCombo); }   // the way that worked last time first
            foreach (int combo in order)
            {
                bool dir = (combo & 1) != 0, flipOff = (combo & 2) != 0;
                doc.ClearSelection2(true);
                bsk.Select2(false, 0);
                Feature e = fm.FeatureExtrusion3(true, false, dir, (int)swEndConditions_e.swEndCondBlind, 0, len, 0,
                    false, false, false, false, 0, 0, false, false, false, false, false, true, true, (int)swStartConditions_e.swStartOffset, rs, flipOff);
                if (e == null) continue;
                double off = 0;
                foreach (Body2 b in BodiesOf(e))
                {
                    var bx = (double[])b.GetBodyBox();
                    double[] c = { (bx[0] + bx[3]) / 2, (bx[1] + bx[4]) / 2, (bx[2] + bx[5]) / 2 };
                    double[] dv = Sub(c, want);
                    double vUp = 0; for (int q = 0; q < 3; q++) vUp += dv[q] * fr.Up[q];
                    double hz = 0; for (int q = 0; q < 3; q++) { double h = dv[q] - vUp * fr.Up[q]; hz += h * h; }
                    // the two brackets sit +/- (rung half length) either side of the ladder line
                    off = Math.Max(off, Math.Abs(Math.Sqrt(hz) - Math.Sqrt(Math.Pow(RungL / 2 - LegL / 2, 2))) );
                }
                if (off < 0.05) { e.Name = "Bracket EL " + F(y, 2); made = e; lastCombo = combo; break; }
                tried += " " + F(off, 3);
                Delete(doc, e);
            }
            if (made == null) throw new Exception("Could not place the ladder brackets at EL " + F(y, 2) + " (off by" + tried + " m).");
            foreach (Body2 b in BodiesOf(made)) b.Name = "Ladder bracket#" + (++bn);
        }

        string cfg = doc.ConfigurationManager.ActiveConfiguration.Name;
        SetMaterial(sw, (PartDoc)doc, cfg, d);
        var info = new Dictionary<string, string[]>();
        info["Stile"] = new[] { "Ladder stile", "ISA 75 x 75 x 5 x " + Mm(L.H * 1000) + " LG" };
        info["Rung"] = new[] { "Rung", "20 NB (M) pipe x 450 LG (IS 1239)" };
        info["Ladder bracket"] = new[] { "Ladder bracket to shell", "ISA 75 x 75 x 5, " + Mm(StandOff * 1000) + " stand-off (length varies with the shell)" };
        info["Cage hoop"] = new[] { "Cage hoop", "ISF 50 x 6, 2 x " + Mm(HoopLeg * 1000) + " legs + half circle R " + Mm(HoopR * 1000) };
        info["Cage vertical"] = new[] { "Cage vertical", "ISF 50 x 6" };
        DescribeCutList(doc, info, d.Density);
        CustomPropertyManager pp = doc.Extension.get_CustomPropertyManager("");
        Prop(pp, "Description", "Cage ladder EL " + F(l.Bottom, 3) + " to " + F(l.Top, 3) + " m, to Veda standard A23 1067");
        Prop(pp, "Design", d.Name);
        Prop(pp, "Material", d.Material);
        Prop(pp, "Made by", "Stack Studio");
        doc.ForceRebuild3(false);
        doc.ClearSelection2(true);
        doc.ShowNamedView2("", (int)swStandardViews_e.swIsometricView);
        Quiet(doc, false);
        doc.ViewZoomtofit2();
        var mp = (MassProperty)doc.Extension.CreateMassProperty();
        mass = mp == null ? 0 : mp.Mass;
        volume = mp == null ? 0 : mp.Volume;
        Prop(pp, "Weight", F(mass, 1) + " kg");
        int errors = 0, warnings = 0;
        if (!doc.Extension.SaveAs3(file, (int)swSaveAsVersion_e.swSaveAsCurrentVersion,
            (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings))
            throw new Exception("SOLIDWORKS could not save " + file + " (error code " + errors + "). Is a file of that name open in SOLIDWORKS?");
        return doc;
    }
    static List<Body2> BodyList(ModelDoc2 doc)
    {
        var l = new List<Body2>();
        var arr = (object[])((PartDoc)doc).GetBodies2((int)swBodyType_e.swSolidBody, false);
        if (arr != null) foreach (object o in arr) l.Add((Body2)o);
        return l;
    }

    // ---------------- Equipment envelope models (other than chimneys) ----------------
    // Run when only.txt next to this source holds "equipment:<part file>": builds the Thermax TPGi 20/8 thermic fluid
    // heater layout model from Thermax GA PZ C781 DG01-1 rev 1 as one multi-body part. Coordinates in metres: x east
    // (right on the GA elevation), y up from FFL (0), z south (towards the viewer of the GA elevation); heater centre
    // at x = z = 0. Dimensions from the GA; items the GA does not dimension are scaled from it and named "(approx)".
    static Frame eqFr;
    static readonly Dictionary<int, Feature> eqBase = new Dictionary<int, Feature>();   // axis (0 x, 1 y, 2 z) -> standard plane square to it
    static readonly List<string> eqLog = new List<string>();
    static string eqGroup = "General";   // assembly group the next items belong to
    static readonly Dictionary<string, object[]> eqInfo = new Dictionary<string, object[]>();   // body name -> group, base name, colour
    static string EqUnique(string baseName)
    {
        if (!eqInfo.ContainsKey(baseName)) return baseName;
        for (int k = 2; ; k++) if (!eqInfo.ContainsKey(baseName + " " + k)) return baseName + " " + k;
    }
    static double[] EqAxis(int ax) { return ax == 0 ? eqFr.Ex : ax == 1 ? eqFr.Up : eqFr.En; }
    static double[] EqM(double x, double y, double z)
    {
        double[] r = new double[3];
        for (int k = 0; k < 3; k++) r[k] = eqFr.O[k] + x * eqFr.Ex[k] + y * eqFr.Up[k] + z * eqFr.En[k];
        return r;
    }
    // point with coordinate 'ax' = v, the other two (a, b) in x-y-z order
    static double[] EqP(int ax, double v, double a, double b)
    {
        if (ax == 0) return EqM(v, a, b);
        if (ax == 1) return EqM(a, v, b);
        return EqM(a, b, v);
    }
    static void EqRect(SketchManager sk, int ax, double v, double a0, double a1, double b0, double b1)
    {
        PolyModel(sk, new[] { EqP(ax, v, a0, b0), EqP(ax, v, a1, b0), EqP(ax, v, a1, b1), EqP(ax, v, a0, b1) });
    }
    static void EqCircle(SketchManager sk, int ax, double v, double a, double b, double r)
    {
        double[] p = ToSketch(sk, EqP(ax, v, a, b));
        sk.CreateCircleByRadius(p[0], p[1], 0, r);
    }
    static void EqPoly(SketchManager sk, int ax, double v, double[][] ab)
    {
        var m = new double[ab.Length][];
        for (int i = 0; i < ab.Length; i++) m[i] = EqP(ax, v, ab[i][0], ab[i][1]);
        PolyModel(sk, m);
    }
    // the standard plane square to each model axis, found by probing a sketch on each
    static void EqFindPlanes(ModelDoc2 doc, List<Feature> planes)
    {
        eqBase.Clear();
        foreach (Feature p in planes)
        {
            doc.ClearSelection2(true);
            SelectPlane(doc, p);
            SketchManager sk = doc.SketchManager;
            sk.InsertSketch(true);
            if (sk.ActiveSketch != null)
            {
                for (int ax = 0; ax < 3; ax++)
                {
                    double[] o = ToSketch(sk, EqM(0, 0, 0)), u = ToSketch(sk, EqP(ax, 1, 0, 0));
                    if (Math.Abs(Math.Abs(u[2] - o[2]) - 1) < 1e-6 && !eqBase.ContainsKey(ax)) eqBase[ax] = p;
                }
                sk.InsertSketch(true);
                Feature e0 = Last(doc);
                if (e0 != null && e0.GetTypeName2() == "ProfileFeature") Delete(doc, e0);
            }
        }
        if (eqBase.Count != 3) throw new Exception("Could not find the three standard planes of the part template.");
    }
    // A prism square to axis 'ax' from lo to hi, its profile drawn by 'draw' (model coordinates, at v = lo). Separate
    // bodies (no merge). The extent along the axis is checked on the body; the other plane side / direction is tried
    // if it is wrong. 'color' = r, g, b (0..1) and transparency.
    static Feature EqPrism(ModelDoc2 doc, int ax, double lo, double hi, string name, Action<SketchManager, double> draw, double[] color)
    {
        Feature basePl = eqBase[ax];
        double[] dir = EqAxis(ax);
        string tried = "";
        foreach (int flip in new[] { 0, (int)swRefPlaneReferenceConstraints_e.swRefPlaneReferenceConstraint_OptionFlip })
        {
            Feature plane = basePl;
            if (Math.Abs(lo) > 1e-9)
            {
                doc.ClearSelection2(true);
                SelectPlane(doc, basePl);
                doc.FeatureManager.InsertRefPlane((int)swRefPlaneReferenceConstraints_e.swRefPlaneReferenceConstraint_Distance | flip, Math.Abs(lo), 0, 0, 0, 0);
                plane = Last(doc);
                if (plane == null || plane.GetTypeName2() != "RefPlane") { tried += " [no plane]"; continue; }
                plane.Name = name + " plane";
            }
            doc.ClearSelection2(true);
            SelectPlane(doc, plane);
            SketchManager sk = doc.SketchManager;
            sk.InsertSketch(true);
            if (sk.ActiveSketch == null || Math.Abs(ToSketch(sk, EqP(ax, lo, 0, 0))[2]) > 1e-6)
            {
                if (sk.ActiveSketch != null) { sk.InsertSketch(true); Feature e1 = Last(doc); if (e1 != null && e1.GetTypeName2() == "ProfileFeature") Delete(doc, e1); }
                if (plane != basePl) Delete(doc, plane);
                tried += " [plane side]";
                continue;
            }
            sk.AddToDB = true;
            draw(sk, lo);
            sk.AddToDB = false;
            sk.InsertSketch(true);
            Feature sketch = Last(doc);
            sketch.Name = name + " sketch";
            foreach (bool d2 in new[] { false, true })
            {
                doc.ClearSelection2(true);
                sketch.Select2(false, 0);
                Feature ext = doc.FeatureManager.FeatureExtrusion3(true, false, d2, (int)swEndConditions_e.swEndCondBlind, 0, hi - lo, 0,
                    false, false, false, false, 0, 0, false, false, false, false, false, true, true, 0, 0, false);
                if (ext == null) { tried += " [no extrusion]"; continue; }
                double[] s = SpanAlong(doc, ext, eqFr, dir);
                if (s != null && Math.Abs(s[0] - lo) < 5e-4 && Math.Abs(s[1] - hi) < 5e-4)
                {
                    ext.Name = name;
                    List<Body2> bodies = BodiesOf(ext);
                    for (int i = 0; i < bodies.Count; i++)
                    {
                        string bn = EqUnique(name);
                        try { bodies[i].Name = bn; } catch (Exception) { }
                        eqInfo[bodies[i].Name ?? bn] = new object[] { eqGroup, name, color };
                        if (color != null)
                            try { bodies[i].MaterialPropertyValues2 = new double[] { color[0], color[1], color[2], 1, 1, 0.3, 0.3, color.Length > 3 ? color[3] : 0, 0 }; } catch (Exception) { }
                    }
                    return ext;
                }
                tried += s == null ? " [no body]" : " [" + F(s[0], 3) + ".." + F(s[1], 3) + "]";
                Delete(doc, ext);
            }
            Delete(doc, sketch);
            if (plane != basePl) Delete(doc, plane);
        }
        eqLog.Add("NOT MADE: " + name + tried);
        return null;
    }
    static Feature EqBox(ModelDoc2 doc, string name, double x0, double x1, double y0, double y1, double z0, double z1, double[] color)
    {
        return EqPrism(doc, 1, y0, y1, name, delegate (SketchManager sk, double v) { EqRect(sk, 1, v, x0, x1, z0, z1); }, color);
    }
    // cylinder (or tube when id > 0) along axis ax, centre (a, b) in the other two coordinates (x-y-z order)
    static Feature EqCyl(ModelDoc2 doc, string name, int ax, double a, double b, double od, double id, double lo, double hi, double[] color)
    {
        return EqPrism(doc, ax, lo, hi, name, delegate (SketchManager sk, double v)
        {
            EqCircle(sk, ax, v, a, b, od / 2);
            if (id > 0) EqCircle(sk, ax, v, a, b, id / 2);
        }, color);
    }
    // flange with bolt holes on a pcd, square to axis ax
    static Feature EqFlange(ModelDoc2 doc, string name, int ax, double a, double b, double od, double bore, double pcd, int n, double hole, double lo, double hi, double[] color)
    {
        return EqPrism(doc, ax, lo, hi, name, delegate (SketchManager sk, double v)
        {
            EqCircle(sk, ax, v, a, b, od / 2);
            if (bore > 0) EqCircle(sk, ax, v, a, b, bore / 2);
            for (int i = 0; i < n; i++)
            {
                double t = Math.PI / n + 2 * Math.PI * i / n;
                EqCircle(sk, ax, v, a + pcd / 2 * Math.Cos(t), b + pcd / 2 * Math.Sin(t), hole / 2);
            }
        }, color);
    }

    public static string BuildEquipment(string file)
    {
        ISldWorks sw = Connect();
        mathUtil = (IMathUtility)sw.GetMathUtility();
        string partTpl = sw.GetUserPreferenceStringValue((int)swUserPreferenceStringValue_e.swDefaultTemplatePart);
        if (string.IsNullOrEmpty(partTpl) || !File.Exists(partTpl)) partTpl = FindTemplate(sw, "prtdot");
        if (partTpl == null) throw new Exception("SOLIDWORKS has no part template.");
        Directory.CreateDirectory(Path.GetDirectoryName(file));
        try { sw.CloseDoc(file); } catch (Exception) { }
        eqLog.Clear();
        eqInfo.Clear();
        eqGroup = "General";
        sw.CommandInProgress = true;
        NewPartCtx c;
        try
        {
            c = NewPart(sw, partTpl);
            eqFr = c.Fr;
            ModelDoc2 doc = c.Doc;
            EqFindPlanes(doc, c.Planes);
            EqHeater(doc);
        }
        finally { sw.CommandInProgress = false; }
        ModelDoc2 md = c.Doc;
        CustomPropertyManager pp = md.Extension.get_CustomPropertyManager("");
        Prop(pp, "Description", "Thermic fluid heater TPGi 20/8 - layout (envelope) model");
        Prop(pp, "Source", "Thermax GA PZ C781 DG01-1 rev 1 (G.A.T.P. & foundation plan)");
        Prop(pp, "Made by", "Stack Studio");
        md.ForceRebuild3(false);
        md.ClearSelection2(true);
        // one reference plane per item: hidden, so the model is not buried under ~80 planes
        try { md.SetUserPreferenceToggle((int)swUserPreferenceToggle_e.swDisplayPlanes, false); } catch (Exception) { }
        Quiet(md, false);
        md.ShowNamedView2("", (int)swStandardViews_e.swIsometricView);
        md.ViewZoomtofit2();
        int errors = 0, warnings = 0;
        if (!md.Extension.SaveAs3(file, (int)swSaveAsVersion_e.swSaveAsCurrentVersion, (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings))
            throw new Exception("SOLIDWORKS could not save " + file + " (error code " + errors + ").");
        int nb = 0;
        try { object[] bs = ((PartDoc)md).GetBodies2((int)swBodyType_e.swSolidBody, false) as object[]; nb = bs == null ? 0 : bs.Length; } catch (Exception) { }
        string asmFile = "";
        try { asmFile = EqAssemble(sw, partTpl, md, file); }
        catch (Exception ex) { eqLog.Add("ASSEMBLY NOT MADE: " + ex.Message + " | " + ex.StackTrace); }
        var o = new StringBuilder();
        foreach (string l in eqLog) o.AppendLine("NOTE|" + l);
        try { File.WriteAllText(Path.ChangeExtension(file, ".log.txt"), string.Join(System.Environment.NewLine, eqLog.ToArray()) + System.Environment.NewLine + nb + " bodies"); } catch (Exception) { }
        o.Append("OK|Equipment model " + (asmFile != "" ? asmFile + " (from " + file + ")" : file) + ", " + nb + " bodies" + (eqLog.Count > 0 ? ", " + eqLog.Count + " item(s) not made" : ""));
        return o.ToString();
    }


    // Every body of the many-body layout part becomes its own part (bodies that are the same piece moved straight share
    // one part file), grouped into sub-assemblies (Foundation, Heater, ...) under one top assembly named after the part
    // file without " - envelope". Parts keep the model's coordinates, so every component sits at the origin, fixed.
    static string EqAssemble(ISldWorks sw, string partTpl, ModelDoc2 multi, string multiFile)
    {
        string asmTpl = sw.GetUserPreferenceStringValue((int)swUserPreferenceStringValue_e.swDefaultTemplateAssembly);
        if (string.IsNullOrEmpty(asmTpl) || !File.Exists(asmTpl)) asmTpl = FindTemplate(sw, "asmdot");
        if (asmTpl == null) throw new Exception("SOLIDWORKS has no assembly template.");
        string dir = Path.GetDirectoryName(multiFile);
        string stem = Path.GetFileNameWithoutExtension(multiFile).Replace(" - envelope", "");
        string partsDir = Path.Combine(dir, "Parts");
        Directory.CreateDirectory(partsDir);
        var d = new Data(); d.Name = stem;
        Frame fr = eqFr;
        var groups = new List<string>();
        var byGroup = new Dictionary<string, List<Inst>>();
        var masters = new List<object[]>();   // body, file, base name
        double[] probe = Unit(new[] { 0.37, 0.61, 0.70 }), probe2 = Unit(new[] { -0.52, 0.18, 0.83 });
        var bodies = new List<Body2>();
        foreach (object ob in (object[])((PartDoc)multi).GetBodies2((int)swBodyType_e.swSolidBody, false)) bodies.Add((Body2)ob);
        char[] bad = Path.GetInvalidFileNameChars();
        sw.DocumentVisible(false, (int)swDocumentTypes_e.swDocPART);
        sw.CommandInProgress = true;
        try
        {
            foreach (Body2 b in bodies)
            {
                string bn = b.Name ?? "";
                object[] info = eqInfo.ContainsKey(bn) ? eqInfo[bn] : new object[] { "General", bn, null };
                string grp = (string)info[0], baseName = (string)info[1];
                var color = info[2] as double[];
                if (!byGroup.ContainsKey(grp)) { byGroup[grp] = new List<Inst>(); groups.Add(grp); }
                double[] mp = (double[])b.GetMassProperties(1);
                double[] c = new[] { mp[0], mp[1], mp[2] };
                Inst found = null;
                foreach (object[] m in masters)
                {
                    if ((string)m[2] != baseName) continue;
                    var b0 = (Body2)m[0];
                    double[] m0 = (double[])b0.GetMassProperties(1);
                    if (Math.Abs(m0[3] / mp[3] - 1) > 1e-6) continue;
                    double[] tr = null; bool ok = true;
                    foreach (double[] dv in new[] { probe, probe2 })
                    {
                        double[] dd = Sub(Ext(b, dv), Ext(b0, dv));
                        if (tr == null) tr = dd; else if (Math.Sqrt(Dot(Sub(dd, tr), Sub(dd, tr))) > 5e-4) ok = false;
                    }
                    double[] dc = Sub(c, new[] { m0[0], m0[1], m0[2] });
                    if (!ok || Math.Sqrt(Dot(Sub(dc, tr), Sub(dc, tr))) > 5e-4) continue;
                    found = new Inst((string)m[1], 0, Dot(dc, Unit(fr.Up)));
                    found.Ta = Dot(dc, Unit(fr.Ex)); found.Tb = Dot(dc, Unit(fr.En));
                    break;
                }
                if (found != null) { byGroup[grp].Add(found); continue; }
                int same = 0;
                foreach (object[] m in masters) if ((string)m[2] == baseName) same++;
                string label = same == 0 ? baseName : baseName + " " + (same + 1);
                string safe = new string(Array.ConvertAll(label.ToCharArray(), delegate (char ch) { return Array.IndexOf(bad, ch) >= 0 ? '-' : ch; }));
                string pf = Path.Combine(partsDir, stem + " - " + safe + ".SLDPRT");
                if (masters.Count > 0 && masters.Count % 12 == 0) Breathe(sw);
                NewPartCtx pc = NewPart(sw, partTpl, fr);
                var copy = (Body2)b.Copy();
                Feature imp = ((PartDoc)pc.Doc).CreateFeatureFromBody3(copy, false, 0) as Feature;
                if (imp == null) throw new Exception("SOLIDWORKS could not copy " + label + " into its own part.");
                imp.Name = label;
                foreach (Body2 nb2 in BodiesOf(imp)) { try { nb2.Name = label; } catch (Exception) { } }
                if (color != null)
                    try { pc.Doc.MaterialPropertyValues = new double[] { color[0], color[1], color[2], 1, 1, 0.3, 0.3, color.Length > 3 ? color[3] : 0, 0 }; } catch (Exception) { }
                if (grp != "Foundation" && grp != "Clear spaces")
                    try { ((PartDoc)pc.Doc).SetMaterialPropertyName2(pc.Doc.ConfigurationManager.ActiveConfiguration.Name, "SOLIDWORKS Materials", "Plain Carbon Steel"); } catch (Exception) { }
                CustomPropertyManager pp = pc.Doc.Extension.get_CustomPropertyManager("");
                Prop(pp, "Description", label);
                Prop(pp, "Group", grp);
                Prop(pp, "Source", "Thermax GA PZ C781 DG01-1 rev 1");
                Prop(pp, "Made by", "Stack Studio");
                pc.Doc.ForceRebuild3(false);
                Quiet(pc.Doc, false);
                int errors = 0, warnings = 0;
                if (!pc.Doc.Extension.SaveAs3(pf, (int)swSaveAsVersion_e.swSaveAsCurrentVersion, (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings))
                    throw new Exception("SOLIDWORKS could not save " + pf + " (error code " + errors + ").");
                try { sw.CloseDoc(pc.Doc.GetTitle()); } catch (Exception) { }
                masters.Add(new object[] { b, pf, baseName });
                byGroup[grp].Add(new Inst(pf, 0, 0));
            }
        }
        finally { sw.DocumentVisible(true, (int)swDocumentTypes_e.swDocPART); }
        // sub-assemblies, then the top assembly
        var top = new List<Inst>();
        var subDocs = new List<ModelDoc2>();
        int n = 0;
        foreach (string g in groups)
        {
            n++;
            string gf = Path.Combine(dir, stem + " - " + n.ToString("00") + " " + g + ".SLDASM");
            try { sw.CloseDoc(gf); } catch (Exception) { }
            double gm;
            subDocs.Add(BuildSubAssembly(sw, asmTpl, byGroup[g], gf, stem + " - " + g, d, out gm));
            top.Add(new Inst(gf, 0, 0));
        }
        string tf = Path.Combine(dir, stem + ".SLDASM");
        try { sw.CloseDoc(tf); } catch (Exception) { }
        double tm;
        ModelDoc2 ta = BuildSubAssembly(sw, asmTpl, top, tf, "Thermic fluid heater TPGi 20/8 - layout model (Thermax GA PZ C781 DG01-1 rev 1)", d, out tm);
        foreach (ModelDoc2 sd in subDocs) { try { sw.CloseDoc(sd.GetTitle()); } catch (Exception) { } }
        try { sw.CloseDoc(multi.GetTitle()); } catch (Exception) { }
        try { ta.SetUserPreferenceToggle((int)swUserPreferenceToggle_e.swDisplayPlanes, false); } catch (Exception) { }
        int e1 = 0; sw.ActivateDoc3(ta.GetTitle(), false, 0, ref e1);
        ta.ShowNamedView2("", (int)swStandardViews_e.swIsometricView);
        ta.ViewZoomtofit2();
        eqLog.Add(masters.Count + " part files, " + groups.Count + " sub-assemblies: " + string.Join(", ", groups.ToArray()));
        return tf;
    }

    static void EqHeater(ModelDoc2 doc)
    {
        double[] concrete = { 0.72, 0.72, 0.70 }, shellC = { 0.80, 0.80, 0.78 }, steel = { 0.45, 0.47, 0.50 }, red = { 0.75, 0.20, 0.15 },
            yellow = { 0.95, 0.75, 0.10 }, blue = { 0.20, 0.40, 0.75 }, green = { 0.25, 0.55, 0.35 }, ghost = { 0.55, 0.75, 1.00, 0.85 };
        const double B = 0.200;          // heater base = top of pad (+200 from FFL)
        const double H = 4.579;          // base to top of shell (GA 4579 +/- 15)
        const double R = 1.884 / 2;      // outer shell OD 1884
        double top = B + H;

        eqGroup = "Foundation";
        // ---- Foundation (GA foundation plan; pads 200 high, blower pad 261) ----
        EqPrism(doc, 1, 0, B, "Foundation pad 1-3 (heater, OPH)", delegate (SketchManager sk, double v)
        {
            EqPoly(sk, 1, v, new[] { new[] { -2.970, -1.100 }, new[] { 1.200, -1.100 }, new[] { 1.200, 2.200 }, new[] { -2.080, 2.200 }, new[] { -2.080, 2.852 }, new[] { -2.970, 2.852 } });
            foreach (double[] q in new[] { new[] { R, 0.0 }, new[] { -R, 0.0 }, new[] { 0.0, R }, new[] { 0.0, -R } }) EqRect(sk, 1, v, q[0] - 0.05, q[0] + 0.05, q[1] - 0.05, q[1] + 0.05);   // heater pockets 100 x 100
            foreach (double px in new[] { -1.658, -1.354 }) foreach (double pz in new[] { 1.606, 1.868 }) EqRect(sk, 1, v, px - 0.04, px + 0.04, pz - 0.04, pz + 0.04);   // ARG frame pockets 80 x 80
        }, concrete);
        EqPrism(doc, 1, B, 0.261, "Foundation pad 2 (blower)", delegate (SketchManager sk, double v)
        {
            EqRect(sk, 1, v, -1.138, -0.288, 1.351, 2.192);
            foreach (double[] q in new[] { new[] { -0.998, 1.439 }, new[] { -0.775, 1.439 }, new[] { -0.998, 2.038 }, new[] { -0.775, 2.038 }, new[] { -0.468, 1.528 }, new[] { -0.468, 1.947 } })
                EqRect(sk, 1, v, q[0] - 0.05, q[0] + 0.05, q[1] - 0.05, q[1] + 0.05);
        }, concrete);
        EqPrism(doc, 1, 0, B, "Foundation pad 6 (fuel filter)", delegate (SketchManager sk, double v)
        {
            EqRect(sk, 1, v, -2.511, -1.611, 3.295, 3.595);
            foreach (double px in new[] { -2.351, -1.771 }) foreach (double pz in new[] { 3.345, 3.545 }) EqRect(sk, 1, v, px - 0.04, px + 0.04, pz - 0.04, pz + 0.04);
        }, concrete);

        eqGroup = "Heater";
        // ---- Heater shell: OD 1884, 4579 high; plates 6 / 10 thk assumed (not on GA) ----
        EqCyl(doc, "Bottom plate (thk approx)", 1, 0, 0, 2 * R, 0, B, B + 0.010, steel);
        EqCyl(doc, "Outer shell OD 1884", 1, 0, 0, 2 * R, 2 * R - 0.012, B + 0.010, top - 0.010, shellC);
        EqCyl(doc, "Roof plate (thk approx)", 1, 0, 0, 2 * R, 0, top - 0.010, top, steel);
        foreach (double h in new[] { 0.891, 2.483, 3.634 })   // stiffening bands, scaled from the GA elevation
            EqCyl(doc, "Shell band EL " + F(B + h, 3) + " (approx)", 1, 0, 0, 1.960, 2 * R, B + h - 0.030, B + h + 0.030, steel);

        // ---- On the roof: burner mounting (centre), explosion door, lifting lugs (approx) ----
        EqCyl(doc, "Burner mounting flange (approx)", 1, 0, 0, 0.593, 0, top, top + 0.030, steel);
        EqCyl(doc, "Burner (approx)", 1, 0, 0, 0.300, 0, top + 0.030, top + 0.380, red);
        EqCyl(doc, "Explosion door (approx)", 1, 0.448, -0.451, 0.250, 0, top, top + 0.100, steel);
        foreach (double zl in new[] { -0.820, 0.820 })
            EqPrism(doc, 2, zl - 0.0125, zl + 0.0125, "Lifting lug (approx)", delegate (SketchManager sk, double v)
            {
                EqRect(sk, 2, v, -0.150, 0.150, top, top + 0.200);
                EqCircle(sk, 2, v, 0, top + 0.120, 0.025);
            }, yellow);

        eqGroup = "Handrail and ladder";
        // ---- Roof handrail 1000 high (GA 1004.6), posts 32 NB; rails as rings at the rail centre ----
        const double Rr = 0.980;
        for (int i = 0; i < 8; i++)
        {
            double t = Math.PI / 8 + Math.PI / 4 * i;
            EqCyl(doc, "Handrail post", 1, Rr * Math.Cos(t), Rr * Math.Sin(t), 0.0424, 0.0424 - 0.0064, top - 0.300, top + 1.0046, yellow);
        }
        EqCyl(doc, "Top rail", 1, 0, 0, 2 * Rr + 0.0424, 2 * Rr - 0.0424, top + 1.0046 - 0.0424, top + 1.0046, yellow);
        EqCyl(doc, "Mid rail", 1, 0, 0, 2 * Rr + 0.0424, 2 * Rr - 0.0424, top + 0.480, top + 0.520, yellow);

        // ---- Cat ladder on the west side, base to 1 m above the roof (stiles 65 x 10, rungs 20 dia at 300) ----
        const double Lx = -1.235;
        foreach (double zs in new[] { -0.2575, 0.2575 })
            EqBox(doc, "Ladder stile", Lx - 0.0325, Lx + 0.0325, B, top + 1.0046, zs - 0.005, zs + 0.005, yellow);
        EqPrism(doc, 2, -0.2525, 0.2525, "Ladder rungs", delegate (SketchManager sk, double v)
        {
            for (double y = B + 0.300; y < top + 0.95; y += 0.300) EqCircle(sk, 2, v, Lx, y, 0.010);
        }, yellow);
        foreach (double yb in new[] { B + 1.5, B + 3.0, top - 0.3 })
            EqBox(doc, "Ladder bracket (approx)", Lx + 0.0325, -R + 0.020, yb - 0.030, yb + 0.030, -0.2575 - 0.005, -0.2575 + 0.005, yellow);

        eqGroup = "Heater";
        // ---- Thermic fluid connections N1 / N2: coil header box, coil ends, headers, 150 NB CL 300 flanges ----
        double yN = B + 4.016;   // GA: 563 below the top of the shell
        EqBox(doc, "Coil header box (approx)", 0.750, 1.122, B + 3.741, B + 4.275, -0.600, 0.590, shellC);
        EqPrism(doc, 0, 1.122, 1.400, "Coil ends to headers (approx)", delegate (SketchManager sk, double v)
        {
            foreach (double zc in new[] { -0.428, -0.280, -0.132, 0.132, 0.280, 0.428 }) EqCircle(sk, 0, v, yN, zc, 0.0603 / 2);
        }, steel);
        eqGroup = "Nozzles";
        EqCyl(doc, "N2 header 150 NB (TF outlet)", 2, 1.400, yN, 0.1683, 0, -0.714, -0.040, steel);
        EqCyl(doc, "N1 header 150 NB (TF inlet)", 2, 1.400, yN, 0.1683, 0, 0.040, 0.714, steel);
        EqFlange(doc, "N2 flange 150 NB CL300 SORF - TF outlet", 2, 1.400, yN, 0.318, 0, 0.2699, 12, 0.022, -0.750, -0.714, blue);
        EqFlange(doc, "N1 flange 150 NB CL300 SORF - TF inlet", 2, 1.400, yN, 0.318, 0, 0.2699, 12, 0.022, 0.714, 0.750, red);

        // ---- N11 flue gas outlet: 700 x 350 duct, flange 780 x 430 with 16 holes 14 dia, face 1050 from the heater centre ----
        double yF = B + 0.435;
        EqPrism(doc, 0, 0.850, 1.038, "Flue gas outlet duct", delegate (SketchManager sk, double v)
        {
            EqRect(sk, 0, v, yF - 0.181, yF + 0.181, -0.356, 0.356);
            EqRect(sk, 0, v, yF - 0.175, yF + 0.175, -0.350, 0.350);
        }, steel);
        EqPrism(doc, 0, 1.038, 1.050, "N11 flue gas outlet flange 780 x 430", delegate (SketchManager sk, double v)
        {
            EqRect(sk, 0, v, yF - 0.215, yF + 0.215, -0.390, 0.390);
            EqRect(sk, 0, v, yF - 0.175, yF + 0.175, -0.350, 0.350);
            for (int k = 0; k < 6; k++) { double zc = -0.370 + 0.148 * k; EqCircle(sk, 0, v, yF - 0.195, zc, 0.007); EqCircle(sk, 0, v, yF + 0.195, zc, 0.007); }
            foreach (double zc in new[] { -0.370, 0.370 }) { EqCircle(sk, 0, v, yF - 0.065, zc, 0.007); EqCircle(sk, 0, v, yF + 0.065, zc, 0.007); }
        }, red);

        eqGroup = "Gas train";
        // ---- Gas train at 1350 above the heater base, 1149 south of the centre; N13 main gas inlet 50 NB CL150 ----
        double yG = B + 1.350, zG = 1.149;
        EqCyl(doc, "Gas train pipe 50 NB", 0, yG, zG, 0.0603, 0, -0.850, 1.024, yellow);
        EqCyl(doc, "Gas inlet riser 50 NB", 1, 1.024, zG, 0.0603, 0, yG, yG + 0.200, yellow);
        EqFlange(doc, "N13 flange 50 NB CL150 SORF - main gas inlet", 1, 1.024, zG, 0.152, 0, 0.1207, 4, 0.019, yG + 0.200, yG + 0.219, red);
        EqBox(doc, "Gas pressure regulator (approx)", -0.320, -0.120, yG - 0.100, yG + 0.150, zG - 0.100, zG + 0.100, yellow);
        EqCyl(doc, "Gas butterfly valve (approx)", 0, yG, zG, 0.250, 0, 0.030, 0.090, yellow);
        EqBox(doc, "Gas multibloc valve (approx)", 0.140, 0.440, yG - 0.125, yG + 0.175, zG - 0.150, zG + 0.150, yellow);
        EqBox(doc, "Gas filter / PRS (approx)", 0.495, 0.645, yG - 0.100, yG + 0.100, zG - 0.075, zG + 0.075, yellow);
        EqCyl(doc, "Gas line to burner (route approx)", 1, -0.850, zG, 0.0603, 0, yG - 0.030, top + 0.200, yellow);

        eqGroup = "Blower";
        // ---- Combustion air blower on pad 2 (C/L of blower 885 west of the heater centre), motor, ARG assembly ----
        double yA = 0.261 + 0.480;
        EqCyl(doc, "Blower casing (approx)", 0, yA, 1.753, 0.840, 0, -1.010, -0.730, blue);
        EqCyl(doc, "Blower motor (approx)", 0, yA, 1.737, 0.280, 0, -0.730, -0.450, green);
        EqBox(doc, "Blower base frame (approx)", -1.100, -0.400, 0.261, 0.321, 1.380, 2.160, steel);
        EqBox(doc, "ARG assembly (approx)", -1.700, -1.340, B, B + 0.500, 1.570, 1.900, blue);

        eqGroup = "OPH skid";
        // ---- OPH assembly (oil pre-heater) on pad 3: 1695 x 890 skid, 970 high (ref) ----
        EqPrism(doc, 1, B, B + 0.100, "OPH skid frame", delegate (SketchManager sk, double v)
        {
            EqRect(sk, 1, v, -2.963, -2.073, 1.152, 2.847);
            EqRect(sk, 1, v, -2.913, -2.123, 1.202, 2.797);
        }, steel);
        EqCyl(doc, "OPH heater body (approx)", 2, -2.518, B + 0.525, 0.350, 0, 1.302, 2.509, green);
        EqBox(doc, "OPH pump and motor (approx)", -2.718, -2.318, B + 0.100, B + 0.450, 2.509, 2.847, green);
        EqBox(doc, "OPH envelope 970 high (ref)", -2.963, -2.073, B + 0.100, B + 0.970, 1.152, 2.847, ghost);

        eqGroup = "Fuel filter skid";
        // ---- Fuel filter on pad 6: two filters at 460 centres, 913 high ----
        EqBox(doc, "Fuel filter frame", -2.496, -1.626, B, B + 0.100, 3.325, 3.565, steel);
        foreach (double xf in new[] { -2.291, -1.831 })
            EqCyl(doc, "Fuel filter body (approx)", 1, xf, 3.445, 0.219, 0, B + 0.100, B + 0.913, green);

        eqGroup = "Clear spaces";
        // ---- Clear spaces (transparent): coil removal above the roof (4980) and the coil lay-down space ----
        EqCyl(doc, "Coil removal space above heater 4980", 1, 0, 0, 2 * R, 0, top, top + 4.980, ghost);
        EqCyl(doc, "Coil removal lay-down space dia 1884", 1, -2.450, -0.428, 2 * R, 0, B, B + 0.050, ghost);
    }

    public static string Build(string dataFile)
    {
        // only.txt "equipment:<part file>": build an equipment layout model instead of the chimney (see BuildEquipment)
        string eqArg = (System.Environment.GetEnvironmentVariable("STACK_SW_ONLY") ?? "").Trim();
        if (eqArg.StartsWith("equipment:", StringComparison.OrdinalIgnoreCase)) return BuildEquipment(eqArg.Substring(10).Trim());
        Data d = Read(dataFile);
        List<Section> sections = Sections(d);
        WriteMaterialDb(d);
        string dir = Path.GetDirectoryName(d.Asm), stem = Path.GetFileNameWithoutExtension(d.Asm);

        ISldWorks sw = Connect();
        mathUtil = (IMathUtility)sw.GetMathUtility();
        string partTpl = sw.GetUserPreferenceStringValue((int)swUserPreferenceStringValue_e.swDefaultTemplatePart);
        string asmTpl = sw.GetUserPreferenceStringValue((int)swUserPreferenceStringValue_e.swDefaultTemplateAssembly);
        if (string.IsNullOrEmpty(partTpl) || !File.Exists(partTpl)) partTpl = FindTemplate(sw, "prtdot");
        if (string.IsNullOrEmpty(asmTpl) || !File.Exists(asmTpl)) asmTpl = FindTemplate(sw, "asmdot");
        if (partTpl == null || asmTpl == null)
            throw new Exception("SOLIDWORKS has no part or assembly template. Open SOLIDWORKS once, finish its first-start questions (units: MMGS), then try again.");

        sw.CommandInProgress = true;   // SOLIDWORKS skips its interactive bookkeeping while the link works (much faster)
        try { return BuildAll(sw, d, sections, partTpl, asmTpl, dir, stem); }
        finally { sw.CommandInProgress = false; }
    }

    static string BuildAll(ISldWorks sw, Data d, List<Section> sections, string partTpl, string asmTpl, string dir, string stem)
    {
        var output = new StringBuilder();
        // Test aid: a file "only.txt" next to this source (passed in by the runner as STACK_SW_ONLY) limits the build to
        // the parts it lists, e.g. "base platforms". Absent in normal use.
        string only = System.Environment.GetEnvironmentVariable("STACK_SW_ONLY") ?? "";
        Func<string, bool> want = delegate (string what) { return only.Trim() == "" || only.IndexOf(what, StringComparison.OrdinalIgnoreCase) >= 0; };
        // Files of an earlier run of the same chimney still open in SOLIDWORKS would block saving: close them first
        // (they are this tool's own output and are rebuilt next).
        try
        {
            string prefix = Path.Combine(dir, stem);
            for (int pass = 0; pass < 2; pass++)   // assemblies first release their parts, so go round twice
            {
            object[] open = sw.GetDocuments() as object[];
            if (open != null)
                foreach (object o in open)
                {
                    var od = o as ModelDoc2;
                    if (od == null) continue;
                    string pn = od.GetPathName() ?? "";
                    if (pn.StartsWith(prefix, StringComparison.OrdinalIgnoreCase)) sw.CloseDoc(pn);
                }
            }
        }
        catch (Exception) { }
        // "mfgonly" (test aid): redraw just the A0 manufacturing drawing from the composed sheet, no 3D model
        if (only.IndexOf("mfgonly", StringComparison.OrdinalIgnoreCase) >= 0 && d.Mfg != null)
        {
            output.AppendLine(VedaMfg.Build(sw, Path.Combine(dir, stem), d.Mfg));
            output.AppendLine("OK|mfg only");
            return output.ToString();
        }
        var files = new List<string>();
        var docs = new List<ModelDoc2>();
        // each finished piece (section, base, platform, ladder flight, accessory) is closed as soon as it is saved: the main
        // assembly opens them again from disk, and a full chimney's hundreds of open parts wear SOLIDWORKS down (it crashed)
        Action release = delegate
        {
            foreach (ModelDoc2 od in docs) { try { sw.CloseDoc(od.GetTitle()); } catch (Exception) { } }
            docs.Clear();
            Breathe(sw);
        };
        buildLog = Path.Combine(dir, stem + " - build log.txt");
        try { File.Delete(buildLog); } catch (Exception) { }
        Log("Build of " + stem + (only.Trim() == "" ? "" : " (only: " + only.Trim() + ")"));
        // Shell sections: each zone a rolled sheet-metal plate, each flange joint one ring part used twice (top of the
        // lower section, turned upside down by moving it down its thickness; bottom of the upper), one sub-assembly per section.
        sheetNotes.Clear();
        fastenerCache.Clear();
        flatFails.Clear();
        extraInst.Clear();
        bodyAlias.Clear();
        // A many-body part (platform, ladder, accessory, staircase, strakes) turned into separate parts and a sub-assembly.
        // If SOLIDWORKS refuses, the many-body part is kept and the summary says so.
        Func<ModelDoc2, string, string, double, double> split = delegate (ModelDoc2 multi, string multiFile, string desc, double massIn)
        {
            string asmFile = Path.ChangeExtension(multiFile, ".SLDASM");
            string pre = Path.GetFileNameWithoutExtension(multiFile);
            try
            {
                Dictionary<string, string[]> inf = lastInfo; lastInfo = null;
                double m = AsSubAssembly(sw, partTpl, asmTpl, d, multiFile, asmFile, desc, pre, inf, docs, multi);
                files.Add(asmFile);
                return m;
            }
            catch (Exception ex)
            {
                Log(" FAILED: " + ex.Message + " | " + ex.StackTrace);
                extraInst.Clear();
                sheetNotes.Add(pre + " kept as one part (" + ex.Message + ")");
                docs.Add(multi);
                files.Add(multiFile);
                return massIn;
            }
        };
        var flangeFiles = new Dictionary<string, string>();
        Func<Flange, string> flangePart = delegate (Flange fl)
        {
            string key = F(fl.El, 3);
            if (flangeFiles.ContainsKey(key)) return flangeFiles[key];
            string ff = Path.Combine(dir, stem + " - Flange EL " + key + ".SLDPRT");
            double fm, fv;
            docs.Add(BuildFlangePart(sw, partTpl, d, fl, ff, out fm, out fv));
            flangeFiles[key] = ff;
            return ff;
        };
        foreach (Section s in sections)
        {
            if (!want("sections")) continue;
            var inst = new List<Inst>();
            int zn = 0;
            foreach (Zone z in s.Zones)
            {
                zn++;
                string zf = Path.Combine(dir, stem + " - S" + s.No + " plate " + zn + ".SLDPRT");
                double zm, zv;
                Log("Shell plate S" + s.No + "-" + zn);
                docs.Add(BuildShellPlate(sw, partTpl, d, z, "Shell plate S" + s.No + "-" + zn, zf, out zm, out zv));
                inst.Add(new Inst(zf, 0, 0));
            }
            if (s.Bottom != null) inst.Add(new Inst(flangePart(s.Bottom), 0, 0));
            if (s.Top != null) inst.Add(new Inst(flangePart(s.Top), 0, -s.Top.T / 1000.0));
            // flange gussets on this section's rings: above its bottom ring, under its top ring
            double gussetVol = 0;
            foreach (int side in new[] { 1, -1 })
            {
                Flange gf = side > 0 ? s.Bottom : s.Top;
                if (gf == null || gf.N <= 0) continue;
                try
                {
                    string gfile = FlangeGussetFile(dir, stem, gf, side);
                    int w = FlangeGussetWidth(d, gf, side);
                    double gv;
                    docs.Add(BuildFlatGusset(sw, partTpl, d, FlangeGussetShape(d, gf, side), FgT, gfile, "Flange gusset",
                        "Flange gusset", w + " x 150 x 8 THK (EL " + F(gf.El, 3) + (side > 0 ? ", above the joint)" : ", below the joint)"), out gv));
                    for (int k = 0; k < gf.N; k++) inst.Add(new Inst(gfile, 2 * Math.PI * k / gf.N, 0));
                    gussetVol += gf.N * FlangeGussetVolume(d, gf, side);
                    Log("  flange gussets EL " + F(gf.El, 3) + (side > 0 ? " above" : " below") + ": " + gf.N + " x " + w + " wide");
                }
                catch (Exception ex) { Log("  flange gussets EL " + F(gf.El, 3) + " failed: " + ex.Message); sheetNotes.Add("Flange gussets at EL " + F(gf.El, 3) + " not modelled (" + ex.Message + ")"); }
            }
            // the joint's bolts, washers and nuts go with the section below the joint
            double boltVol = 0;
            if (s.Top != null && s.Top.N > 0)
            {
                Log("Flange bolts at EL " + F(s.Top.El, 3));
                try { inst.AddRange(FlangeBoltParts(sw, partTpl, d, s.Top, dir, stem, docs, out boltVol)); }
                catch (Exception ex) { Log(" flange bolts failed: " + ex.Message); sheetNotes.Add("Flange bolts at EL " + F(s.Top.El, 3) + " not modelled (" + ex.Message + ")"); boltVol = 0; }
            }
            string file = Path.Combine(dir, stem + " - S" + s.No + ".SLDASM");
            double mass;
            docs.Add(BuildSubAssembly(sw, asmTpl, inst, file, "Chimney shell section " + s.No + ", EL " + F(s.ElBottom, 3) + " to " + F(s.ElTop, 3) + " m", d, out mass));
            files.Add(file);
            output.AppendLine("PART|" + file + "|" + mass.ToString("R", IC) + "|" + (mass / d.Density).ToString("R", IC) + "|" + (SectionPartsVolume(s) + boltVol + gussetVol).ToString("R", IC) + "|" + s.No + "|" + F(s.ElBottom, 3) + "|" + F(s.ElTop, 3));
            release();
        }

        if (d.Base != null && want("base"))
        {
            List<Inst> bi = BuildBaseParts(sw, partTpl, d, dir, stem, docs);
            string file = Path.Combine(dir, stem + " - Base.SLDASM");
            double mass;
            docs.Add(BuildSubAssembly(sw, asmTpl, bi, file, "Chimney base: base plate, chair (gussets, top plate), foundation bolts and anchor plates", d, out mass));
            files.Add(file);
            double ev = baseExtraVol; foreach (double v in BaseVolumes(d)) ev += v;
            output.AppendLine("PART|" + file + "|" + mass.ToString("R", IC) + "|" + (mass / d.Density).ToString("R", IC) + "|" + ev.ToString("R", IC) + "|Base|" + F(Layout(d).ElBoltBottom, 3) + "|" + F(Layout(d).ElBoltTop, 3));
            release();
        }

        foreach (Platform pl in d.Platforms)
        {
            if (!want("platforms")) continue;
            string file = Path.Combine(dir, stem + " - P" + pl.No + ".SLDPRT");
            double mass, volume;
            Log("BuildPlatform " + Path.GetFileName(file));
            platformBraceVol = 0;   // a part platform has none
            ModelDoc2 md = BuildPlatform(sw, partTpl, d, pl, file, out mass, out volume);
            mass = split(md, file, "Platform P" + pl.No + " at EL " + F(pl.El, 3) + " m", mass);
            volume = mass / d.Density;
            file = files[files.Count - 1];
            double ev = 0; foreach (double v in PlatformVolumes(d, pl)) ev += v;
            ev -= platformCut + platformToeLess;   // the ladder opening (measured cut) and the toe flat's gap at it
            ev += platformBraceVol;                // knee braces, pads and cleats (own parts in the platform sub-assembly)
            output.AppendLine("PART|" + file + "|" + mass.ToString("R", IC) + "|" + volume.ToString("R", IC) + "|" + ev.ToString("R", IC) + "|P" + pl.No + "|" + F(pl.El - DeckT - ChD, 3) + "|" + F(pl.El + RailH, 3));
            release();
        }

        if (d.Ladder != null && want("ladder"))
        {
            Ladder whole = d.Ladder;
            List<double[]> flights = LadderFlights(d);
            for (int fi = 0; fi < flights.Count; fi++)
            {
                double[] fl = flights[fi];
                d.Ladder = new Ladder { Bottom = fl[0], Top = fl[1], CageTop = fl[2] };
                string nm = flights.Count == 1 ? "Ladder" : "Ladder " + (fi + 1);
                string file = Path.Combine(dir, stem + " - " + nm + ".SLDPRT");
                double mass, volume;
                Log("BuildLadder " + Path.GetFileName(file) + (flights.Count > 1 ? " (EL " + F(fl[0], 3) + " to " + F(fl[1], 3) + ", " + F(fl[3] * 180 / Math.PI, 1) + " deg)" : ""));
                try
                {
                    ModelDoc2 md = BuildLadder(sw, partTpl, d, file, out mass, out volume);
                    subRot = fl[3];   // the flight turned to its side of the ladder line
                    mass = split(md, file, "Cage ladder" + (flights.Count > 1 ? " flight " + (fi + 1) : "") + ", EL " + F(fl[0], 3) + " to " + F(fl[1], 3) + " m", mass);
                    subRot = 0;
                    volume = mass / d.Density;
                    file = files[files.Count - 1];
                    double ev = 0; foreach (double v in LadderVolumes(d)) ev += v;
                    output.AppendLine("PART|" + file + "|" + mass.ToString("R", IC) + "|" + volume.ToString("R", IC) + "|" + ev.ToString("R", IC) + "|" + nm + "|" + F(fl[0], 3) + "|" + F(fl[1], 3));
                    release();
                }
                finally { d.Ladder = whole; subRot = 0; }
            }
        }

        foreach (AccPart a in d.Accessories)
        {
            if (!want("acc") || a.Pieces.Count == 0) continue;
            string file = Path.Combine(dir, stem + " - " + a.Name + ".SLDPRT");
            double mass, volume;
            Log("BuildAccessory " + Path.GetFileName(file));
            ModelDoc2 md = BuildAccessory(sw, partTpl, d, a, file, out mass, out volume);
            if (a.Pieces.Count > 1) { mass = split(md, file, a.Name, mass); volume = mass / d.Density; file = files[files.Count - 1]; }
            else { docs.Add(md); files.Add(file); }
            output.AppendLine("PART|" + file + "|" + mass.ToString("R", IC) + "|" + volume.ToString("R", IC) + "|" + AccVolume(a).ToString("R", IC) + "|Acc:" + a.Name + "|" + F(a.Z0, 3) + "|" + F(a.Z1, 3));
            release();
        }
        if (d.Stair != null && want("stair"))
        {
            string file = Path.Combine(dir, stem + " - Staircase.SLDPRT");
            double mass, volume;
            Log("BuildStaircase " + Path.GetFileName(file));
            ModelDoc2 md = BuildStaircase(sw, partTpl, d, file, out mass, out volume);
            mass = split(md, file, "Spiral staircase, EL " + F(d.Stair.Bottom, 3) + " m up", mass);
            volume = mass / d.Density;
            file = files[files.Count - 1];
            output.AppendLine("PART|" + file + "|" + mass.ToString("R", IC) + "|" + volume.ToString("R", IC) + "|" + StairVolume(d).ToString("R", IC) + "|Staircase|" + F(d.Stair.Bottom, 3) + "|" + F(StairTop(d.Stair) + 1.0, 3));
            release();
        }
        if (d.Strakes != null && d.Strakes.Pieces.Count > 0 && want("strakes"))
        {
            string file = Path.Combine(dir, stem + " - Strakes.SLDPRT");
            double mass, volume;
            Log("BuildStrakes " + Path.GetFileName(file));
            ModelDoc2 md = BuildStrakes(sw, partTpl, d, file, out mass, out volume);
            mass = split(md, file, "Helical strakes", mass);
            volume = mass / d.Density;
            file = files[files.Count - 1];
            output.AppendLine("PART|" + file + "|" + mass.ToString("R", IC) + "|" + volume.ToString("R", IC) + "|" + StrakeVolume(d).ToString("R", IC) + "|Strakes|" + F(d.Strakes.Pieces[0][0], 3) + "|" + F(d.Strakes.Pieces[d.Strakes.Pieces.Count - 1][1], 3));
            release();
        }

        // Assembly: every section at the assembly origin (parts are modelled at their real elevations), all fixed.
        var asm = (ModelDoc2)sw.NewDocument(asmTpl, 0, 0, 0);
        if (asm == null) throw new Exception("SOLIDWORKS could not create a new assembly from " + asmTpl);
        var ad = (AssemblyDoc)asm;
        var xf = new double[16 * files.Count];
        var cs = new string[files.Count];
        for (int i = 0; i < files.Count; i++)
        {
            xf[16 * i] = 1; xf[16 * i + 4] = 1; xf[16 * i + 8] = 1; xf[16 * i + 12] = 1;   // identity, scale 1
            cs[i] = "";
        }
        Log("Main assembly: " + files.Count + " components");
        var comps = (object[])ad.AddComponents3(files.ToArray(), xf, cs);
        if (comps == null || comps.Length != files.Count) throw new Exception("SOLIDWORKS could not add the sections to the assembly.");
        asm.ClearSelection2(true);
        foreach (object c in comps) ((Component2)c).Select4(true, null, false);
        ad.FixComponent();
        asm.ClearSelection2(true);
        CustomPropertyManager ap = asm.Extension.get_CustomPropertyManager("");
        Prop(ap, "Description", "Chimney shell, " + sections.Count + " sections");
        Prop(ap, "Design", d.Name);
        Prop(ap, "Made by", "Stack Studio");
        asm.ForceRebuild3(false);
        asm.ShowNamedView2("", (int)swStandardViews_e.swIsometricView);
        asm.ViewZoomtofit2();
        var amp = (MassProperty)asm.Extension.CreateMassProperty();
        double amass = amp == null ? 0 : amp.Mass;
        int errors = 0, warnings = 0;
        if (!asm.Extension.SaveAs3(d.Asm, (int)swSaveAsVersion_e.swSaveAsCurrentVersion,
            (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings))
            throw new Exception("SOLIDWORKS could not save " + d.Asm + " (error code " + errors + ").");
        foreach (ModelDoc2 p in docs) { try { sw.CloseDoc(p.GetTitle()); } catch (Exception) { } }
        output.AppendLine("ASM|" + d.Asm + "|" + amass.ToString("R", IC));
        if (d.Ga != null)
        {
            // The model is saved by now; a drawing problem is reported but does not lose the model.
            Log("GA drawing");
            try { output.AppendLine(VedaGA.Build(sw, mathUtil, asm, d.Asm, amass, d.Ga)); }
            catch (Exception ex) { output.AppendLine("GAERR|" + ex.Message.Replace("\r", " ").Replace("\n", " ")); }
        }
        if (d.Mfg != null)
        {
            if (d.Ga != null) { d.Mfg.TbDir = d.Ga.TbDir; d.Mfg.TbSpec = d.Ga.TbSpec; d.Mfg.TbLogo = d.Ga.TbLogo; }
            d.Mfg.Props.Add(new[] { "Weight", Math.Round(amass).ToString("#,##0", IC) });   // title block weight = the model's mass
            d.Mfg.Asm = asm; d.Mfg.Mu = mathUtil; d.Mfg.AsmFile = d.Asm;
            Log("Manufacturing drawing");
            try { output.AppendLine(VedaMfg.Build(sw, Path.Combine(dir, stem), d.Mfg)); }
            catch (Exception ex) { output.AppendLine("MFGERR|" + ex.Message.Replace("\r", " ").Replace("\n", " ")); }
        }
        if (sheetNotes.Count > 0) output.AppendLine("NOTE|Not in sheet metal: " + string.Join("; ", sheetNotes.ToArray()));
        if (flatFails.Count > 0) output.AppendLine("NOTE|Sheet metal that does not flatten: " + string.Join("; ", flatFails.ToArray()));
        Log("Drawings done");
        output.Append("OK|" + sw.RevisionNumber());
        Log("Finished");
        return output.ToString();
    }
}
