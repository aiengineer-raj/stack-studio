// Stack Studio -> SOLIDWORKS link (trial: the stack shell as one revolved part).
// Compiled on the user's computer by Windows PowerShell (Add-Type, C# 5) against the SOLIDWORKS interop
// assemblies installed with SOLIDWORKS (api\redist). Every call below was checked against the SOLIDWORKS 2025
// API reference installed on Veda's computer (sldworksapi.chm) and compiled against its interop assemblies.
//
// Input (text, one item per line, invariant culture, millimetres):
//   name=<design name>
//   zone=<EL bottom>;<EL top>;<ID bottom>;<ID top>;<thickness>     (EL in m above the stack base, ID and t in mm)
// Output: one line "OK|<file>|<volume m3>|<SOLIDWORKS revision>" or an exception message.
using System;
using System.IO;
using System.Globalization;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using SolidWorks.Interop.sldworks;
using SolidWorks.Interop.swconst;

public static class StackToSolidWorks
{
    public class Zone { public double ElBottom, ElTop, IdBottom, IdTop, T; }

    static double Num(string s) { return double.Parse(s.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture); }

    public static List<Zone> ReadZones(string file, out string name)
    {
        name = "Stack";
        var zones = new List<Zone>();
        foreach (string raw in File.ReadAllLines(file))
        {
            string line = raw.Trim();
            if (line.StartsWith("name=")) name = line.Substring(5);
            else if (line.StartsWith("zone="))
            {
                string[] f = line.Substring(5).Split(';');
                if (f.Length != 5) throw new Exception("Bad zone line: " + line);
                var z = new Zone { ElBottom = Num(f[0]), ElTop = Num(f[1]), IdBottom = Num(f[2]), IdTop = Num(f[3]), T = Num(f[4]) };
                if (!(z.ElTop > z.ElBottom) || !(z.IdBottom > 0) || !(z.IdTop > 0) || !(z.T > 0)) throw new Exception("Zone with impossible size: " + line);
                zones.Add(z);
            }
        }
        if (zones.Count == 0) throw new Exception("No shell zones in the data file.");
        zones.Sort(delegate (Zone a, Zone b) { return a.ElBottom.CompareTo(b.ElBottom); });
        for (int i = 1; i < zones.Count; i++)
            if (Math.Abs(zones[i].ElBottom - zones[i - 1].ElTop) > 1e-6) throw new Exception("Zones are not continuous at EL " + zones[i - 1].ElTop);
        return zones;
    }

    // The wall in the sketch plane: x = radius, y = elevation, metres. Outer face from the base up, then the inner
    // face from the top down, as one closed polygon (steps where the thickness changes between zones).
    public static List<double[]> Profile(List<Zone> zones)
    {
        var outer = new List<double[]>();
        var inner = new List<double[]>();
        foreach (Zone z in zones)
        {
            double yb = z.ElBottom, yt = z.ElTop;
            double rib = z.IdBottom / 2000.0, rit = z.IdTop / 2000.0, t = z.T / 1000.0;
            Add(outer, rib + t, yb); Add(outer, rit + t, yt);
            Add(inner, rib, yb); Add(inner, rit, yt);
        }
        var poly = new List<double[]>(outer);
        for (int i = inner.Count - 1; i >= 0; i--) Add(poly, inner[i][0], inner[i][1]);
        if (Same(poly[0], poly[poly.Count - 1])) poly.RemoveAt(poly.Count - 1);
        // Drop points that sit on a straight line between their neighbours (one sketch line per straight face)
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

    static ISldWorks Connect()
    {
        object app = null;
        try { app = Marshal.GetActiveObject("SldWorks.Application"); } catch (COMException) { }
        if (app == null)
        {
            Type t = Type.GetTypeFromProgID("SldWorks.Application");
            if (t == null) throw new Exception("SOLIDWORKS is not installed on this computer.");
            app = Activator.CreateInstance(t);
        }
        var sw = (ISldWorks)app;
        for (int i = 0; i < 600 && !sw.StartupProcessCompleted; i++) System.Threading.Thread.Sleep(500);   // up to 5 minutes for SOLIDWORKS to start
        sw.Visible = true;
        return sw;
    }

    // The three standard planes are the first RefPlane features in a new part (Front, Top, Right), whatever the language.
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

    public static string Build(string dataFile, string outFile)
    {
        string name;
        List<Zone> zones = ReadZones(dataFile, out name);
        List<double[]> poly = Profile(zones);

        ISldWorks sw = Connect();
        string template = sw.GetUserPreferenceStringValue((int)swUserPreferenceStringValue_e.swDefaultTemplatePart);
        if (string.IsNullOrEmpty(template) || !File.Exists(template))
            throw new Exception("SOLIDWORKS has no default part template (Tools > Options > System Options > Default Templates).");
        var doc = (ModelDoc2)sw.NewDocument(template, 0, 0, 0);
        if (doc == null) throw new Exception("SOLIDWORKS could not create a new part from " + template);

        List<Feature> planes = Planes(doc);   // [0] Front (XY), [1] Top, [2] Right (YZ)
        FeatureManager fm = doc.FeatureManager;

        // Stack axis: Front x Right = the vertical Y axis
        doc.ClearSelection2(true);
        if (!planes[0].Select2(false, 0) || !planes[2].Select2(true, 0)) throw new Exception("Could not select the Front and Right planes.");
        if (!doc.InsertAxis2(true)) throw new Exception("Could not create the stack axis.");
        var axis = (Feature)doc.FeatureByPositionReverse(0);
        axis.Name = "Stack axis";

        // Wall profile on the Front plane
        doc.ClearSelection2(true);
        planes[0].Select2(false, 0);
        SketchManager sk = doc.SketchManager;
        sk.InsertSketch(true);
        sk.AddToDB = true;   // no snapping to grid or other entities while the lines are drawn
        for (int i = 0; i < poly.Count; i++)
        {
            double[] a = poly[i], b = poly[(i + 1) % poly.Count];
            if (sk.CreateLine(a[0], a[1], 0, b[0], b[1], 0) == null) throw new Exception("Could not draw the shell profile.");
        }
        sk.AddToDB = false;
        sk.InsertSketch(true);
        var sketch = (Feature)doc.FeatureByPositionReverse(0);
        sketch.Name = "Shell profile";

        // Revolve 360 degrees about the stack axis
        doc.ClearSelection2(true);
        sketch.Select2(false, 0);
        axis.Select2(true, 16);
        Feature shell = fm.FeatureRevolve2(true, true, false, false, false, false,
            (int)swEndConditions_e.swEndCondBlind, (int)swEndConditions_e.swEndCondBlind, 2 * Math.PI, 0,
            false, false, 0, 0, 0, 0, 0, true, true, true);
        if (shell == null) throw new Exception("SOLIDWORKS could not revolve the shell profile.");
        shell.Name = "Shell";
        doc.ClearSelection2(true);
        doc.ShowNamedView2("", (int)swStandardViews_e.swIsometricView);
        doc.ViewZoomtofit2();

        double volume = 0;
        var mp = (MassProperty)doc.Extension.CreateMassProperty();
        if (mp != null) volume = mp.Volume;

        int errors = 0, warnings = 0;
        bool saved = doc.Extension.SaveAs3(outFile, (int)swSaveAsVersion_e.swSaveAsCurrentVersion,
            (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings);
        if (!saved) throw new Exception("SOLIDWORKS could not save " + outFile + " (error code " + errors + ").");
        return "OK|" + outFile + "|" + volume.ToString("R", CultureInfo.InvariantCulture) + "|" + sw.RevisionNumber();
    }
}
