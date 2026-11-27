// Veda drawing templates for SOLIDWORKS: draws the Veda title block (titleblock/veda-titleblock.txt, the same
// geometry as the approved preview) with the Veda logo into a sheet format, and saves an A3 and an A1 sheet format
// (.slddrt) and drawing template (.drwdot) into one folder, which is added to SOLIDWORKS' template and sheet-format
// locations so the templates show in File > New. The blue fields are notes linked to the drawing's own properties
// ($PRP), so nobody types inside the title block: Stack Studio (or File > Properties) fills them.
// Compiled together with StackToSolidWorks.cs by stack-to-solidworks.ps1 (C# 5, mscorlib + System only).
using System;
using System.IO;
using System.Globalization;
using System.Collections.Generic;
using SolidWorks.Interop.sldworks;
using SolidWorks.Interop.swconst;

public static class VedaTitleBlock
{
    const double BorderLeft = 20, BorderOther = 10, BorderWidth = 0.7;   // mm; left margin for binding
    static readonly CultureInfo Inv = CultureInfo.InvariantCulture;

    class Spec
    {
        public double W, H;
        public List<double[]> Lines = new List<double[]>();     // x1 y1 x2 y2 width
        public List<double[]> Circles = new List<double[]>();   // cx cy r
        public List<string[]> Texts = new List<string[]>();     // x y h align prop text
        public double[] Logo;                                   // x1 y1 x2 y2
    }

    static Spec Read(string file)
    {
        var s = new Spec();
        foreach (string raw in File.ReadAllLines(file))
        {
            string line = raw.TrimEnd('\r');
            if (line.Length < 2) continue;
            string[] p = line.Split('|');
            switch (p[0])
            {
                case "W": s.W = D(p[1]); s.H = D(p[2]); break;
                case "L": s.Lines.Add(new[] { D(p[1]), D(p[2]), D(p[3]), D(p[4]), D(p[5]) }); break;
                case "C": s.Circles.Add(new[] { D(p[1]), D(p[2]), D(p[3]) }); break;
                case "G": s.Logo = new[] { D(p[1]), D(p[2]), D(p[3]), D(p[4]) }; break;
                case "T":   // the text itself may contain '|' only in theory; rejoin the tail
                    s.Texts.Add(new[] { p[1], p[2], p[3], p[4], p[5], string.Join("|", p, 6, p.Length - 6) });
                    break;
            }
        }
        if (s.W <= 0 || s.Lines.Count == 0) throw new Exception("The title block layout file is empty or damaged: " + file);
        return s;
    }

    static double D(string v) { return double.Parse(v, Inv); }
    static string F(double v) { return v.ToString("0.###", Inv); }

    // Properties the title block shows, in the order they appear in File > Properties.
    static List<string> Props(Spec s)
    {
        var list = new List<string>();
        foreach (string[] t in s.Texts)
            if (t[4] != "" && !t[4].StartsWith("SW-") && !list.Contains(t[4])) list.Add(t[4]);
        return list;
    }

    // Scale comes from SOLIDWORKS itself (the sheet scale); every other field from the drawing's own properties.
    static string Link(string prop)
    {
        if (prop == "Scale") return "$PRP:\"SW-Sheet Scale\"";
        return "$PRP:\"" + prop + "\"";
    }

    public static string Build(string outDir, string specFile, string logoFile)
    {
        Spec spec = Read(specFile);
        if (!File.Exists(logoFile)) throw new Exception("The Veda logo file is missing: " + logoFile);
        return BuildWith(StackToSolidWorks.Connect(), outDir, specFile, logoFile);
    }

    public static string BuildWith(ISldWorks sw, string outDir, string specFile, string logoFile)
    {
        Spec spec = Read(specFile);
        if (!File.Exists(logoFile)) throw new Exception("The Veda logo file is missing: " + logoFile);
        Directory.CreateDirectory(outDir);
        string baseTemplate = DrawingTemplate(sw);
        var result = new List<string>();
        foreach (string size in new[] { "A3", "A1", "A0" })
        {
            // A0 is portrait, as Veda's chimney manufacturing drawings are
            double w = size == "A3" ? 420 : 841, h = size == "A3" ? 297 : size == "A1" ? 594 : 1189;
            string fmt = Path.Combine(outDir, "Veda " + size + ".slddrt");
            string tpl = Path.Combine(outDir, "Veda " + size + ".drwdot");
            MakeTemplate(sw, baseTemplate, spec, logoFile, size, w, h, fmt, tpl);
            result.Add("FILE|" + fmt);
            result.Add("FILE|" + tpl);
        }
        AddLocation(sw, (int)swUserPreferenceStringValue_e.swFileLocationsDocumentTemplates, outDir);
        AddLocation(sw, (int)swUserPreferenceStringValue_e.swFileLocationsSheetFormat, outDir);
        result.Add("OK|" + outDir);
        return string.Join("\n", result.ToArray());
    }

    // The user's default drawing template (Tools > Options > Default Templates); otherwise the first drawing
    // template found in SOLIDWORKS' template folders. Only its document settings are used: the sheet is replaced.
    static string DrawingTemplate(ISldWorks sw)
    {
        string t = sw.GetUserPreferenceStringValue((int)swUserPreferenceStringValue_e.swDefaultTemplateDrawing) ?? "";
        if (t != "" && File.Exists(t) && !Path.GetFileName(t).StartsWith("Veda ", StringComparison.OrdinalIgnoreCase)) return t;
        string dirs = sw.GetUserPreferenceStringValue((int)swUserPreferenceStringValue_e.swFileLocationsDocumentTemplates) ?? "";
        foreach (string d in dirs.Split(';'))
        {
            if (d.Trim() == "" || !Directory.Exists(d.Trim())) continue;
            foreach (string f in Directory.GetFiles(d.Trim(), "*.drwdot"))
                if (!Path.GetFileName(f).StartsWith("Veda ", StringComparison.OrdinalIgnoreCase)) return f;
        }
        string found = StackToSolidWorks.FindTemplate(sw, "drwdot");
        if (found != null) return found;
        throw new Exception("No SOLIDWORKS drawing template was found. Open SOLIDWORKS once, finish its first-start questions (units: MMGS), then try again.");
    }

    static void MakeTemplate(ISldWorks sw, string baseTemplate, Spec spec, string logo, string size,
        double w, double h, string fmtFile, string tplFile)
    {
        var doc = (ModelDoc2)sw.NewDocument(baseTemplate, (int)swDwgPaperSizes_e.swDwgPapersUserDefined, w / 1000, h / 1000);
        if (doc == null) throw new Exception("SOLIDWORKS could not start a new drawing from " + baseTemplate + ".");
        var dd = (DrawingDoc)doc;
        try
        {
            string sheetName = ((Sheet)dd.GetCurrentSheet()).GetName();
            // Blank sheet of the right size, no sheet format, first-angle projection (IS / Veda practice)
            dd.SetupSheet6(sheetName, (int)swDwgPaperSizes_e.swDwgPapersUserDefined, (int)swDwgTemplates_e.swDwgTemplateNone,
                1, 1, true, "", w / 1000, h / 1000, "Default", true, 0, 0, 0, 0, 0, 0);

            dd.EditTemplate();
            doc.ClearSelection2(true);
            doc.Extension.SelectAll(); if (((SelectionMgr)doc.SelectionManager).GetSelectedObjectCount2(-1) > 0) doc.EditDelete();   // anything left from the base template's format
            doc.ClearSelection2(true);

            double ox = w - BorderOther - spec.W, oy = BorderOther;   // block at the bottom-right inside the border
            var sm = doc.SketchManager;
            sm.AddToDB = true;           // exact coordinates: no snapping or automatic relations
            sm.DisplayWhenAdded = false;

            var byWidth = new Dictionary<double, List<SketchSegment>>();
            Action<double, double, double, double, double> line = (x1, y1, x2, y2, lw) =>
            {
                var seg = (SketchSegment)sm.CreateLine(x1 / 1000, y1 / 1000, 0, x2 / 1000, y2 / 1000, 0);
                if (seg == null) return;
                if (!byWidth.ContainsKey(lw)) byWidth[lw] = new List<SketchSegment>();
                byWidth[lw].Add(seg);
            };
            // drawing frame
            bool zoned = size == "A0";   // A0: frame 10 mm in on all sides, zone strips H..A across and 1..12 down (Veda A0 sheets)
            double l = zoned ? BorderOther : BorderLeft, r = w - BorderOther, b = BorderOther, t = h - BorderOther;
            line(l, b, r, b, BorderWidth); line(r, b, r, t, BorderWidth); line(r, t, l, t, BorderWidth); line(l, t, l, b, BorderWidth);
            var zoneTexts = new List<string[]>();
            if (zoned)
            {
                const double zs = 6; const int cols = 8, rows = 12;
                line(l - zs, b - zs, r + zs, b - zs, 0.25); line(r + zs, b - zs, r + zs, t + zs, 0.25);
                line(r + zs, t + zs, l - zs, t + zs, 0.25); line(l - zs, t + zs, l - zs, b - zs, 0.25);
                for (int i = 0; i <= cols; i++)
                {
                    double x = l + (r - l) * i / cols;
                    if (i > 0 && i < cols) { line(x, b - zs, x, b, 0.35); line(x, t, x, t + zs, 0.35); }
                    if (i < cols)
                    {
                        string ch = "HGFEDCBA".Substring(i, 1); double xc = l + (r - l) * (i + 0.5) / cols;
                        zoneTexts.Add(new[] { F(xc), F(b - 4.5), "3", "C", "", ch }); zoneTexts.Add(new[] { F(xc), F(t + 1.5), "3", "C", "", ch });
                    }
                }
                for (int j = 0; j <= rows; j++)
                {
                    double y = t - (t - b) * j / rows;
                    if (j > 0 && j < rows) { line(l - zs, y, l, y, 0.35); line(r, y, r + zs, y, 0.35); }
                    if (j < rows)
                    {
                        double yc = t - (t - b) * (j + 0.5) / rows; string no = (j + 1).ToString(Inv);
                        zoneTexts.Add(new[] { F(l - 3), F(yc - 1.5), "3", "C", "", no }); zoneTexts.Add(new[] { F(r + 3), F(yc - 1.5), "3", "C", "", no });
                    }
                }
            }
            // title block and projection symbol
            foreach (double[] ln in spec.Lines) line(ox + ln[0], oy + ln[1], ox + ln[2], oy + ln[3], ln[4]);
            foreach (double[] c in spec.Circles)
            {
                var seg = (SketchSegment)sm.CreateCircleByRadius((ox + c[0]) / 1000, (oy + c[1]) / 1000, 0, c[2] / 1000);
                if (seg != null) { if (!byWidth.ContainsKey(0.25)) byWidth[0.25] = new List<SketchSegment>(); byWidth[0.25].Add(seg); }
            }
            sm.DisplayWhenAdded = true;
            sm.AddToDB = false;
            foreach (KeyValuePair<double, List<SketchSegment>> kv in byWidth)
            {
                doc.ClearSelection2(true);
                foreach (SketchSegment seg in kv.Value) seg.Select4(true, null);
                dd.SetLineWidthCustom(kv.Key / 1000);
            }
            doc.ClearSelection2(true);

            // logo: square, centred in its box
            if (spec.Logo != null)
            {
                double bx1 = ox + spec.Logo[0], by1 = oy + spec.Logo[1], bx2 = ox + spec.Logo[2], by2 = oy + spec.Logo[3];
                double side = Math.Min(bx2 - bx1, by2 - by1);
                var pic = (SketchPicture)sm.InsertSketchPicture(logo);
                if (pic == null) throw new Exception("SOLIDWORKS could not insert the Veda logo picture.");
                pic.SetSize(side / 1000, side / 1000, false);
                pic.SetOrigin(((bx1 + bx2) / 2 - side / 2) / 1000, ((by1 + by2) / 2 - side / 2) / 1000);
            }
            doc.ClearSelection2(true);

            // texts: fixed labels, and fields linked to the drawing's properties
            foreach (string[] zt in zoneTexts) Place(doc, D(zt[0]), D(zt[1]), D(zt[2]), zt[3], zt[5]);
            foreach (string[] tx in spec.Texts)
            {
                string prop = tx[4];
                string text = prop != "" ? Link(prop) : tx[5];
                Place(doc, ox + D(tx[0]), oy + D(tx[1]), D(tx[2]), tx[3], text);
            }
            doc.ClearSelection2(true);
            dd.EditSheet();
            doc.GraphicsRedraw2();

            if (File.Exists(fmtFile)) File.Delete(fmtFile);
            dd.ActivateSheet(sheetName);
            if (!((Sheet)dd.GetCurrentSheet()).SaveFormat(fmtFile) || !File.Exists(fmtFile))
                throw new Exception("SOLIDWORKS did not save the sheet format " + fmtFile + ".");
            // tie the template's sheet to the saved format file, so later edits to the .slddrt can be reloaded
            dd.SetupSheet6(sheetName, (int)swDwgPaperSizes_e.swDwgPapersUserDefined, (int)swDwgTemplates_e.swDwgTemplateCustom,
                1, 1, true, fmtFile, w / 1000, h / 1000, "Default", false, 0, 0, 0, 0, 0, 0);

            // the fields as drawing properties, so they are listed (empty) in File > Properties
            CustomPropertyManager pm = doc.Extension.get_CustomPropertyManager("");
            foreach (string p in Props(spec))
                pm.Add3(p, (int)swCustomInfoType_e.swCustomInfoText, p == "SheetSize" ? size : "",
                    (int)swCustomPropertyAddOption_e.swCustomPropertyReplaceValue);

            int errors = 0, warnings = 0;
            if (File.Exists(tplFile)) File.Delete(tplFile);
            if (!doc.Extension.SaveAs3(tplFile, (int)swSaveAsVersion_e.swSaveAsCurrentVersion,
                (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings) || !File.Exists(tplFile))
                throw new Exception("SOLIDWORKS did not save the drawing template " + tplFile + " (error " + errors + ").");
        }
        finally
        {
            try { sw.CloseDoc(doc.GetTitle()); } catch (Exception) { }
        }
    }

    // One note. Its anchor is put exactly on (x, y): x is the left end or the centre (align L / C), y the baseline.
    // The note is first written as "H8" (no descenders), measured, moved, then given its real text; the anchor
    // stays put when the text changes, so linked fields line up whatever the value.
    static void Place(ModelDoc2 doc, double x, double y, double hmm, string align, string text)
    {
        doc.ClearSelection2(true);
        var note = (Note)doc.InsertNote("H8");
        if (note == null) throw new Exception("SOLIDWORKS could not add a note to the title block.");
        var ann = (Annotation)note.GetAnnotation();
        var tf = (TextFormat)ann.GetTextFormat(0);
        tf.CharHeight = hmm / 1000;
        tf.TypeFaceName = "Arial";
        tf.Bold = false; tf.Italic = false; tf.Underline = false;
        ann.SetTextFormat(0, false, tf);
        note.SetTextJustification(align == "C" ? (int)swTextJustification_e.swTextJustificationCenter
            : align == "R" ? (int)swTextJustification_e.swTextJustificationRight : (int)swTextJustification_e.swTextJustificationLeft);
        ann.SetLeader3((int)swLeaderStyle_e.swNO_LEADER, 0, true, false, false, false);
        ann.SetPosition2(x / 1000, y / 1000, 0);
        for (int pass = 0; pass < 2; pass++)
        {
            var e = note.GetExtent() as double[];
            if (e == null || e.Length < 6) break;
            double ax = align == "C" ? (e[0] + e[3]) / 2 : align == "R" ? e[3] : e[0];
            double dx = x / 1000 - ax, dy = y / 1000 - e[1];
            if (Math.Abs(dx) < 1e-6 && Math.Abs(dy) < 1e-6) break;
            var pos = ann.GetPosition() as double[];
            if (pos == null) break;
            ann.SetPosition2(pos[0] + dx, pos[1] + dy, 0);
        }
        note.SetText(text);
        doc.ClearSelection2(true);
    }

    static void AddLocation(ISldWorks sw, int which, string dir)
    {
        string list = sw.GetUserPreferenceStringValue(which) ?? "";
        foreach (string d in list.Split(';'))
            if (string.Equals(d.Trim().TrimEnd('\\'), dir.TrimEnd('\\'), StringComparison.OrdinalIgnoreCase)) return;
        sw.SetUserPreferenceStringValue(which, list.Trim().TrimEnd(';') == "" ? dir : list.TrimEnd(';') + ";" + dir);
    }
}
