// GA drawing of the chimney assembly on the Veda A1 drawing template: elevation, plan and an isometric view,
// a bill of materials (one row per part, with each part's weight from SOLIDWORKS) and the Veda title block filled
// from the design's project details. Compiled together with StackToSolidWorks.cs (C# 5, mscorlib + System only).
using System;
using System.IO;
using System.Globalization;
using System.Collections.Generic;
using SolidWorks.Interop.sldworks;
using SolidWorks.Interop.swconst;

public static class VedaGA
{
    static readonly CultureInfo IC = CultureInfo.InvariantCulture;
    // Preferred drawing scales (IS 10713 / ISO 5455 series: 1:2, 1:5, 1:10 and their multiples by 10)
    static readonly int[] Scales = { 1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000 };
    const double SheetW = 0.841, SheetH = 0.594;   // A1, metres

    public class Settings
    {
        public string Template = "", TbDir = "", TbSpec = "", TbLogo = "";
        public List<string[]> Props = new List<string[]>();   // name, value (drawing custom properties = title block)
    }

    static int ScaleFor(double modelLen, double room)
    {
        foreach (int n in Scales) if (modelLen / n <= room) return n;
        return Scales[Scales.Length - 1];
    }

    public static string Build(ISldWorks sw, IMathUtility mu, ModelDoc2 asm, string asmFile, double asmMass, Settings s)
    {
        string tpl = s.Template;
        if (tpl == "" || !File.Exists(tpl))
        {
            if (s.TbDir == "" || !File.Exists(s.TbSpec)) throw new Exception("The Veda drawing template is not installed (SolidWorks > Install Veda drawing templates).");
            VedaTitleBlock.BuildWith(sw, s.TbDir, s.TbSpec, s.TbLogo);
            tpl = Path.Combine(s.TbDir, "Veda A1.drwdot");
            if (!File.Exists(tpl)) throw new Exception("The Veda A1 drawing template could not be made.");
        }

        // Extent of the assembly: the longest axis is the chimney axis (the parts are modelled at real elevations).
        var box = (double[])((AssemblyDoc)asm).GetBox(0);
        if (box == null || box.Length < 6) throw new Exception("SOLIDWORKS did not give the size of the chimney assembly.");
        double[] ext = { box[3] - box[0], box[4] - box[1], box[5] - box[2] };
        int up = 0; for (int k = 1; k < 3; k++) if (ext[k] > ext[up]) up = k;
        double height = ext[up], width = 0;
        for (int k = 0; k < 3; k++) if (k != up) width = Math.Max(width, ext[k]);
        double[] pBot = { (box[0] + box[3]) / 2, (box[1] + box[4]) / 2, (box[2] + box[5]) / 2 }, pTop = (double[])pBot.Clone();
        pBot[up] = box[up]; pTop[up] = box[up + 3];

        var doc = (ModelDoc2)sw.NewDocument(tpl, (int)swDwgPaperSizes_e.swDwgPapersUserDefined, SheetW, SheetH);
        if (doc == null) throw new Exception("SOLIDWORKS could not start a drawing from " + tpl + ".");
        var dd = (DrawingDoc)doc;

        // Layout (mm on the A1 sheet): frame 20..831 x 10..584; title block 513..831 x 10..65; BOM top-right.
        // Elevation on the left over the full frame height; plan and isometric in the middle column.
        int nElev = ScaleFor(height * 1000, 520);
        var sheet = (Sheet)dd.GetCurrentSheet();

        View elev = PlaceAxial(dd, doc, mu, asmFile, pBot, pTop, true, 0.110, 0.300);
        if (elev == null) throw new Exception("Could not place the elevation view of the chimney.");
        SetScale(doc, elev, nElev);
        bool flip = false;
        double[] sb = ToSheet(mu, elev, pBot), st = ToSheet(mu, elev, pTop);
        if (st[1] < sb[1]) flip = true;
        if (flip) { elev.Angle = Math.PI; doc.EditRebuild3(); }
        // keep the elevation's base on the bottom of the frame + 25 mm, its axis at x = 110 mm
        Move(elev, mu, pBot, 0.110, 0.055);

        int nPlan = ScaleFor(width * 1000, 150);
        View plan = PlaceAxial(dd, doc, mu, asmFile, pBot, pTop, false, 0.300, 0.420);
        if (plan != null)
        {
            SetScale(doc, plan, nPlan);
            Move(plan, mu, pTop, 0.300, 0.440);
        }

        int nIso = ScaleFor(height * 1000, 260);
        var iso = (View)dd.CreateDrawViewFromModelView3(asmFile, "*Isometric", 0.300, 0.200, 0);
        if (iso != null)
        {
            SetScale(doc, iso, nIso);
        }

        // The title block's SCALE is the sheet scale: set it to the elevation's scale now that every view has its
        // own fixed scale (SOLIDWORKS resets the sheet scale when the first view goes in).
        sheet.SetScale(1, nElev, false, false);
        doc.EditRebuild3();

        // Labels under the views
        Label(doc, elev, "ELEVATION");
        if (plan != null) Label(doc, plan, "PLAN");
        if (iso != null) Label(doc, iso, "ISOMETRIC VIEW");

        // Bill of materials: one row per part (sections, base, platforms, ladder) with its weight.
        string bomTpl = BomTemplate(sw);
        // Parts-only BOM for the assembly's active configuration (a top-level BOM needs its configurations set
        // separately and comes out empty without it; with no subassemblies both list the same parts).
        string cfg = asm.ConfigurationManager.ActiveConfiguration.Name;
        var bomAnn = (BomTableAnnotation)elev.InsertBomTable4(false, 0.831, 0.584,
            (int)swBOMConfigurationAnchorType_e.swBOMConfigurationAnchor_TopRight, (int)swBomType_e.swBomType_TopLevelOnly,
            cfg, bomTpl, false, (int)swNumberingType_e.swNumberingType_Flat, false);
        // Top level: one row per section, base, platform, ladder, staircase, strakes and accessory sub-assembly. A
        // top-level BOM comes out empty until its configuration is set; if it is still empty, fall back to parts only.
        if (bomAnn != null && ((TableAnnotation)bomAnn).RowCount <= 1)
        {
            try
            {
                BomFeature bfe = bomAnn.BomFeature;
                object vis = null;
                var names = bfe.GetConfigurations(false, ref vis) as object[];
                if (names != null)
                {
                    var shown = new bool[names.Length];
                    for (int i = 0; i < names.Length; i++) shown[i] = string.Equals(names[i] as string, cfg, StringComparison.OrdinalIgnoreCase);
                    bfe.SetConfigurations(false, shown, names);
                    doc.ForceRebuild3(false);
                }
            }
            catch (Exception) { }
        }
        if (bomAnn != null && ((TableAnnotation)bomAnn).RowCount <= 1)
        {
            try { ((TableAnnotation)bomAnn).Anchored = false; } catch (Exception) { }
            Feature bf = bomAnn.BomFeature.GetFeature();
            doc.ClearSelection2(true);
            if (bf != null && bf.Select2(false, 0)) doc.EditDelete();
            bomAnn = (BomTableAnnotation)elev.InsertBomTable4(false, 0.831, 0.584,
                (int)swBOMConfigurationAnchorType_e.swBOMConfigurationAnchor_TopRight, (int)swBomType_e.swBomType_PartsOnly,
                cfg, bomTpl, false, (int)swNumberingType_e.swNumberingType_Flat, false);
        }
        if (bomAnn != null)
        {
            var tbl = (TableAnnotation)bomAnn;
            // the part number column only repeats the file names; the description says what each part is
            for (int c = tbl.ColumnCount - 1; c >= 0; c--)
                if (string.Equals((tbl.get_Text(0, c) ?? "").Trim(), "PART NUMBER", StringComparison.OrdinalIgnoreCase)) tbl.DeleteColumn2(c, false);
            int cols = tbl.ColumnCount;
            if (tbl.InsertColumn2((int)swTableItemInsertPosition_e.swTableItemInsertPosition_Last, 0, "WEIGHT",
                (int)swInsertTableColumnWidthStyle_e.swInsertColumn_DefaultWidth))
                bomAnn.SetColumnCustomProperty(cols, "Weight");
            // widths (m): item no., description, qty, weight
            double[] wd = { 0.014, 0.085, 0.012, 0.024 };
            for (int c = 0; c < tbl.ColumnCount && c < wd.Length; c++) tbl.SetColumnWidth(c, wd[c], 0);
            tbl.Title = "BILL OF MATERIALS";
            tbl.TitleVisible = true;
        }

        // Title block: the drawing's own properties
        CustomPropertyManager pm = doc.Extension.get_CustomPropertyManager("");
        foreach (string[] p in s.Props)
            pm.Add3(p[0], (int)swCustomInfoType_e.swCustomInfoText, p[1], (int)swCustomPropertyAddOption_e.swCustomPropertyReplaceValue);
        pm.Add3("Weight", (int)swCustomInfoType_e.swCustomInfoText, Math.Round(asmMass).ToString("#,##0", IC),
            (int)swCustomPropertyAddOption_e.swCustomPropertyReplaceValue);
        pm.Add3("SheetSize", (int)swCustomInfoType_e.swCustomInfoText, "A1", (int)swCustomPropertyAddOption_e.swCustomPropertyReplaceValue);

        doc.ForceRebuild3(false);
        doc.ViewZoomtofit2();
        string file = Path.Combine(Path.GetDirectoryName(asmFile), Path.GetFileNameWithoutExtension(asmFile) + " - GA.SLDDRW");
        int errors = 0, warnings = 0;
        if (!doc.Extension.SaveAs3(file, (int)swSaveAsVersion_e.swSaveAsCurrentVersion,
            (int)swSaveAsOptions_e.swSaveAsOptions_Silent, null, null, ref errors, ref warnings))
            throw new Exception("SOLIDWORKS could not save " + file + " (error code " + errors + "). Is a file of that name open in SOLIDWORKS?");
        // A PDF copy for checking and sending (same name); a failure here does not stop anything.
        string pdf = Path.ChangeExtension(file, ".pdf");
        try
        {
            int e2 = 0, w2 = 0;
            doc.Extension.SaveAs3(pdf, (int)swSaveAsVersion_e.swSaveAsCurrentVersion, (int)swSaveAsOptions_e.swSaveAsOptions_Silent | (int)swSaveAsOptions_e.swSaveAsOptions_Copy, null, null, ref e2, ref w2);
        }
        catch (Exception) { }
        return "DWG|" + file + "|" + nElev + "|" + (bomAnn == null ? 0 : ((TableAnnotation)bomAnn).RowCount - 1);
    }

    internal static double[] ToSheet(IMathUtility mu, View v, double[] p)
    {
        var pt = (MathPoint)mu.CreatePoint(new double[] { p[0], p[1], p[2] });
        var xf = (MathTransform)v.ModelToViewTransform;
        var r = (MathPoint)pt.MultiplyTransform(xf);
        return (double[])r.ArrayData;
    }

    // Moves a view so that model point p lands on sheet point (x, y).
    internal static void Move(View v, IMathUtility mu, double[] p, double x, double y)
    {
        double[] at = ToSheet(mu, v, p);
        var pos = (double[])v.Position;
        v.Position = new double[] { pos[0] + x - at[0], pos[1] + y - at[1] };
    }

    // A standard view in which the chimney axis runs up the sheet (elevation) or points out of it (plan).
    // The template may be Y-up or Z-up, so each named view is tried and the axis checked on the sheet.
    static View PlaceAxial(DrawingDoc dd, ModelDoc2 doc, IMathUtility mu, string asmFile, double[] pBot, double[] pTop, bool elevation, double x, double y)
    {
        string[] names = elevation ? new[] { "*Front", "*Right", "*Back", "*Left", "*Top", "*Bottom" } : new[] { "*Top", "*Bottom", "*Front", "*Right", "*Back", "*Left" };
        foreach (string n in names)
        {
            var v = (View)dd.CreateDrawViewFromModelView3(asmFile, n, x, y, 0);
            if (v == null) continue;
            double[] b = ToSheet(mu, v, pBot), t = ToSheet(mu, v, pTop);
            double dx = t[0] - b[0], dy = t[1] - b[1], len = Math.Sqrt(dx * dx + dy * dy);
            bool ok = elevation ? (len > 1e-6 && Math.Abs(dx) < 0.02 * len) : len < 1e-3;   // upside down is turned later
            if (ok) { v.SetName2(elevation ? "Elevation" : "Plan"); return v; }
            doc.ClearSelection2(true);
            if (doc.Extension.SelectByID2(v.GetName2(), "DRAWINGVIEW", 0, 0, 0, false, 0, null, 0)) doc.EditDelete();
            doc.ClearSelection2(true);
        }
        return null;
    }

    // Scale of a view, set explicitly (not "use sheet scale") and read back, so the label always tells the truth.
    internal static void SetScale(ModelDoc2 doc, View v, int n)
    {
        v.UseSheetScale = 0;
        v.ScaleRatio = new double[] { 1, n };
        doc.EditRebuild3();
    }

    static string ScaleText(View v)
    {
        var r = v.ScaleRatio as double[];
        if (r == null || r.Length < 2 || r[0] <= 0) return "";
        double n = r[1] / r[0];
        return "SCALE 1:" + (Math.Abs(n - Math.Round(n)) < 1e-6 ? Math.Round(n).ToString(IC) : n.ToString("0.##", IC));
    }

    static void Label(ModelDoc2 doc, View v, string text) { Label(doc, v, text, 0.006); }
    static void Label(ModelDoc2 doc, View v, string text, double below)
    {
        var o = (double[])v.GetOutline();
        doc.ClearSelection2(true);
        var note = (Note)doc.InsertNote(text + "\r\n" + ScaleText(v));
        if (note == null) return;
        var ann = (Annotation)note.GetAnnotation();
        var tf = (TextFormat)ann.GetTextFormat(0);
        tf.CharHeight = 0.005; tf.TypeFaceName = "Arial"; tf.Underline = false;
        ann.SetTextFormat(0, false, tf);
        note.SetTextJustification((int)swTextJustification_e.swTextJustificationCenter);
        ann.SetLeader3((int)swLeaderStyle_e.swNO_LEADER, 0, true, false, false, false);
        ann.SetPosition2((o[0] + o[2]) / 2, o[1] - below, 0);
        doc.ClearSelection2(true);
    }

    static string BomTemplate(ISldWorks sw)
    {
        string dirs = sw.GetUserPreferenceStringValue((int)swUserPreferenceStringValue_e.swFileLocationsBOMTemplates) ?? "";
        foreach (string d in dirs.Split(';'))
        {
            string f = Path.Combine(d.Trim(), "bom-standard.sldbomtbt");
            if (d.Trim() != "" && File.Exists(f)) return f;
        }
        foreach (string d in dirs.Split(';'))
        {
            if (d.Trim() == "" || !Directory.Exists(d.Trim())) continue;
            string[] any = Directory.GetFiles(d.Trim(), "*.sldbomtbt");
            if (any.Length > 0) return any[0];
        }
        return "";
    }

    // ---------------------------------------------------------------------------------------------------------
    // Linked parts sheet of the manufacturing drawing: a second sheet whose views are real SOLIDWORKS views of the
    // chimney assembly - the elevation and detail views of the base, a flange joint and a platform - with a
    // parts-only bill of materials and a balloon (item number) on every part. Balloons, quantities and weights
    // follow the model: rebuild the model and the sheet updates. W, H: sheet size in mm.
    public static string AddPartsSheet(ISldWorks sw, IMathUtility mu, ModelDoc2 doc, ModelDoc2 asm, string asmFile, double W, double H)
    {
        var dd = (DrawingDoc)doc;
        var log = new System.Text.StringBuilder();
        var box = (double[])((AssemblyDoc)asm).GetBox(0);
        if (box == null || box.Length < 6) throw new Exception("SOLIDWORKS did not give the size of the chimney assembly.");
        double[] ext = { box[3] - box[0], box[4] - box[1], box[5] - box[2] };
        int up = 0; for (int k = 1; k < 3; k++) if (ext[k] > ext[up]) up = k;
        double height = ext[up];
        double[] pBot = { (box[0] + box[3]) / 2, (box[1] + box[4]) / 2, (box[2] + box[5]) / 2 }, pTop = (double[])pBot.Clone();
        pBot[up] = box[up]; pTop[up] = box[up + 3];
        double w = W / 1000, h = H / 1000;

        // the new sheet uses the first sheet's format (the Veda title block)
        var first = (Sheet)dd.GetCurrentSheet();
        string firstName = first.GetName(), fmt = "";
        try { fmt = first.GetTemplateName() ?? ""; } catch (Exception) { }
        int nElev = ScaleFor(height * 1000, H - 130);
        string sheetName = "PARTS";
        bool made = dd.NewSheet4(sheetName, (int)swDwgPaperSizes_e.swDwgPapersUserDefined, (int)swDwgTemplates_e.swDwgTemplateCustom,
            1, nElev, true, fmt, w, h, "", 0, 0, 0, 0, 0, 0);
        if (!made) throw new Exception("SOLIDWORKS could not add the parts sheet (sheet format " + (fmt == "" ? "none" : fmt) + ").");
        dd.ActivateSheet(sheetName);
        var sheet = (Sheet)dd.GetCurrentSheet();
        log.AppendLine("sheet " + sheet.GetName() + " " + W + " x " + H + ", format " + fmt);

        // Elevation along the left edge, base 60 mm above the bottom of the sheet
        double ex = Math.Max(0.07, 0.09 * w);
        View elev = PlaceAxial(dd, doc, mu, asmFile, pBot, pTop, true, ex, h / 2);
        if (elev == null) throw new Exception("Could not place the elevation view on the parts sheet.");
        SetScale(doc, elev, nElev);
        double[] sb = ToSheet(mu, elev, pBot), st = ToSheet(mu, elev, pTop);
        if (st[1] < sb[1]) { elev.Angle = Math.PI; doc.EditRebuild3(); }
        Move(elev, mu, pBot, ex, 0.090);   // room under the base for its balloons and the label
        sheet.SetScale(1, nElev, false, false);
        doc.EditRebuild3();

        // Parts-only bill of materials, top right: item no., description, qty, size, material, weight
        string bomTpl = BomTemplate(sw);
        string cfg = asm.ConfigurationManager.ActiveConfiguration.Name;
        var bomAnn = (BomTableAnnotation)elev.InsertBomTable4(false, w - 0.010, h - 0.010,
            (int)swBOMConfigurationAnchorType_e.swBOMConfigurationAnchor_TopRight, (int)swBomType_e.swBomType_PartsOnly,
            cfg, bomTpl, false, (int)swNumberingType_e.swNumberingType_Flat, false);
        string bomName = "";
        int rows = 0;
        if (bomAnn != null)
        {
            var tbl = (TableAnnotation)bomAnn;
            for (int c = tbl.ColumnCount - 1; c >= 0; c--)
                if (string.Equals((tbl.get_Text(0, c) ?? "").Trim(), "PART NUMBER", StringComparison.OrdinalIgnoreCase)) tbl.DeleteColumn2(c, false);
            foreach (string[] col in new[] { new[] { "SIZE", "Size" }, new[] { "MATERIAL", "Material" }, new[] { "WEIGHT", "Weight" } })
            {
                int at = tbl.ColumnCount;
                if (tbl.InsertColumn2((int)swTableItemInsertPosition_e.swTableItemInsertPosition_Last, 0, col[0],
                    (int)swInsertTableColumnWidthStyle_e.swInsertColumn_DefaultWidth))
                    bomAnn.SetColumnCustomProperty(at, col[1]);
            }
            double[] wd = { 0.011, 0.085, 0.010, 0.105, 0.025, 0.022 };
            for (int c = 0; c < tbl.ColumnCount && c < wd.Length; c++) tbl.SetColumnWidth(c, wd[c], 0);
            // one line per row in 2.5 mm text, rows 5.5 mm high (the template's rows grow with wrapped text and stay
            // that tall), so a long list stays above the title block; smaller if it still does not fit
            double room2 = h - 0.010 - 0.085, txt = 0.0025, rowH = 0.0055;
            int nr = tbl.RowCount;
            if ((nr + 1) * rowH > room2) { double k = room2 / ((nr + 1) * rowH); txt = Math.Max(0.0018, txt * k); rowH = Math.Max(0.004, rowH * k); }
            try
            {
                var tf = (TextFormat)tbl.GetTextFormat();
                tf.CharHeight = txt; tf.TypeFaceName = "Arial";
                tbl.SetTextFormat(false, tf);
            }
            catch (Exception) { }
            for (int i = 0; i < nr; i++)
            {
                try { tbl.SetLockRowHeight(i, false); } catch (Exception) { }
                try { tbl.SetRowHeight(i, i == 0 ? rowH * 1.4 : rowH, 0); } catch (Exception) { }
            }
            doc.EditRebuild3();
            {
                double tot = 0;
                for (int i = 0; i < tbl.RowCount; i++) { try { tot += tbl.GetRowHeight(i); } catch (Exception) { } }
                log.AppendLine(string.Format(IC, "parts list text {0:0.0} mm, rows {1:0.0} mm, height {2:0} mm (room {3:0})", txt * 1000, rowH * 1000, tot * 1000, room2 * 1000));
            }
            tbl.Title = "PARTS LIST";
            tbl.TitleVisible = true;
            rows = tbl.RowCount - 1;
            try { bomName = bomAnn.BomFeature.Name; } catch (Exception) { }
        }
        log.AppendLine("parts list " + rows + " rows" + (bomName == "" ? "" : " (" + bomName + ")"));

        // Detail views: the base, the lowest flange joint and the first platform, found from the top-level parts
        double rShell = 0, zJoint = double.NaN, rFl = 0, zP = double.NaN, pW = 0, pH = 0, bW = 0, bH = 0;
        double[] baseC = null, ladC = null;
        var comps = ((AssemblyDoc)asm).GetComponents(true) as object[];
        if (comps != null)
            foreach (object o in comps)
            {
                var c = o as Component2;
                if (c == null) continue;
                var b = c.GetBox(false, false) as double[];
                if (b == null || b.Length < 6) continue;
                string nm = c.Name2 ?? "";
                double half = 0; for (int k = 0; k < 3; k++) if (k != up) half = Math.Max(half, (b[k + 3] - b[k]) / 2);
                double[] mid = { (b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2 };
                if (nm.Contains(" - Base-")) { baseC = mid; bW = half; bH = b[up + 3] - b[up]; }
                else if (nm.Contains(" - S2-")) { rShell = rShell == 0 ? half : Math.Min(rShell, half); }
                else if (nm.Contains(" - P1-")) { zP = mid[up]; pW = half; pH = b[up + 3] - b[up]; }
                else if (nm.Contains(" - Ladder-")) ladC = mid;
            }
        // the lowest flange joint, from the flange ring parts themselves (inside the section sub-assemblies)
        var all2 = ((AssemblyDoc)asm).GetComponents(false) as object[];
        if (all2 != null)
        {
            double lowest = double.MaxValue;
            var zs = new Dictionary<string, List<double>>();
            var rs = new Dictionary<string, double>();
            foreach (object o in all2)
            {
                var c = o as Component2;
                if (c == null) continue;
                string pn = Path.GetFileNameWithoutExtension(c.GetPathName() ?? "");
                int at = pn.IndexOf(" - Flange EL ", StringComparison.Ordinal);
                if (at < 0) continue;
                var b = c.GetBox(false, false) as double[];
                if (b == null || b.Length < 6) continue;
                double el;
                if (!double.TryParse(pn.Substring(at + 13), NumberStyles.Float, IC, out el)) continue;
                if (!zs.ContainsKey(pn)) { zs[pn] = new List<double>(); rs[pn] = 0; }
                zs[pn].Add((b[up] + b[up + 3]) / 2);
                for (int k = 0; k < 3; k++) if (k != up) rs[pn] = Math.Max(rs[pn], (b[k + 3] - b[k]) / 2);
                if (el < lowest) lowest = el;
            }
            foreach (string pn in zs.Keys)
            {
                double el; double.TryParse(pn.Substring(pn.IndexOf(" - Flange EL ", StringComparison.Ordinal) + 13), NumberStyles.Float, IC, out el);
                if (Math.Abs(el - lowest) > 1e-6) continue;
                double sum = 0; foreach (double z in zs[pn]) sum += z;
                zJoint = sum / zs[pn].Count; rFl = rs[pn];
            }
        }
        // The lateral model direction that runs across the sheet in the elevation, pointing right
        double[] dir = new double[3];
        {
            double best = 0;
            for (int k = 0; k < 3; k++)
            {
                if (k == up) continue;
                double[] q = (double[])pBot.Clone(); q[k] += 1;
                double dx = ToSheet(mu, elev, q)[0] - ToSheet(mu, elev, pBot)[0];
                if (Math.Abs(dx) > Math.Abs(best)) { best = dx; dir = new double[3]; dir[k] = Math.Sign(dx); }
            }
        }
        // details on the side of the shell away from the ladder, so the ladder does not hide the joint
        double side = 1;
        if (ladC != null) { double sl = 0; for (int k = 0; k < 3; k++) sl += (ladC[k] - pBot[k]) * dir[k]; if (sl > 0.01) side = -1; }
        if ((System.Environment.GetEnvironmentVariable("STACK_SW_ONLY") ?? "").Contains("side-")) side = -1;   // test aid
        log.AppendLine("details on side " + side + (ladC != null ? " (away from the ladder)" : ""));
        var details = new List<object[]>();   // target point, model radius, label
        if (baseC != null) details.Add(new object[] { baseC, Math.Max(0.3, 0.55 * Math.Max(2 * bW, bH)), "BASE" });
        if (!double.IsNaN(zJoint) && rFl > 0)
        {
            double[] t = (double[])pBot.Clone(); t[up] = zJoint; for (int k = 0; k < 3; k++) t[k] += side * dir[k] * (rFl - 0.06);
            details.Add(new object[] { t, 0.20, "FLANGE JOINT" });
        }
        if (!double.IsNaN(zP) && pW > 0)
        {
            double r0 = rShell > 0 ? rShell : 0.5 * pW;
            double[] t = (double[])pBot.Clone(); t[up] = zP; for (int k = 0; k < 3; k++) t[k] += side * dir[k] * (r0 + pW) / 2;
            details.Add(new object[] { t, Math.Max(0.4, 0.6 * Math.Max(pW - r0 + 0.3, pH)), "PLATFORM" });
        }
        // free area for details: between the elevation and the parts list, stacked from the top
        double colX0 = ex + 0.06, colX1 = w - 0.010 - 0.270;
        if (colX1 - colX0 < 0.15) colX1 = colX0 + 0.15;
        double room = Math.Min(colX1 - colX0, (h - 0.12) / Math.Max(1, details.Count)) * 1000 * 0.8;
        var dviews = new List<View>();
        var circ = new Dictionary<View, double[]>();   // each detail view's circle on the sheet: x, y, radius
        double yNext = h - 0.030;
        string letters = "ABCDEFGH";
        for (int i = 0; i < details.Count; i++)
        {
            var t = (double[])details[i][0]; double r = (double)details[i][1];
            int n = ScaleFor(2 * r * 1000, room);
            double size = 2 * r / n;
            double cy = yNext - size / 2 - 0.010;
            View dv = DetailAt(doc, dd, mu, elev, t, r, n, (colX0 + colX1) / 2, cy, letters[i].ToString(), log);
            if (dv != null)
            {
                dviews.Add(dv);
                double[] pc = ToSheet(mu, elev, t);
                var er = elev.ScaleRatio as double[];
                double ve = er != null && er.Length > 1 && er[0] > 0 ? er[1] / er[0] : nElev;
                circ[dv] = new[] { (colX0 + colX1) / 2, cy, r / n, pc[0], pc[1], r / ve };   // on the detail, then on the elevation
                log.AppendLine("detail " + letters[i] + " (" + details[i][2] + ") 1:" + n);
                var o = dv.GetOutline() as double[];
                yNext = (o != null && o.Length >= 4 ? o[1] : cy - size / 2) - 0.025;
            }
            else { log.AppendLine("detail " + letters[i] + " (" + details[i][2] + ") could not be made"); yNext = cy - size / 2 - 0.025; }
        }
        dd.ActivateSheet(sheetName);
        doc.EditRebuild3();

        var asmComps = new List<Component2>();
        if (all2 != null) foreach (object o in all2) { var c = o as Component2; if (c != null) asmComps.Add(c); }
        // Balloons: one per part in each view, numbered from the parts list
        int nBalloons = 0;
        var all = new List<View>(); all.Add(elev); all.AddRange(dviews);
        foreach (View v in all)
        {
            try { if (bomName != "") v.SetKeepLinkedToBOM(true, bomName); } catch (Exception) { }
            doc.ClearSelection2(true);
            if (!doc.Extension.SelectByID2(v.GetName2(), "DRAWINGVIEW", 0, 0, 0, false, 0, null, 0)) continue;
            AutoBalloonOptions opt = dd.CreateAutoBalloonOptions();
            opt.Layout = (int)swBalloonLayoutType_e.swDetailingBalloonLayout_Square;
            opt.IgnoreMultiple = true;
            opt.Style = (int)swBalloonStyle_e.swBS_Circular;
            opt.Size = rows > 99 ? (int)swBalloonFit_e.swBF_3Chars : (int)swBalloonFit_e.swBF_2Chars;
            opt.UpperTextContent = (int)swBalloonTextContent_e.swBalloonTextItemNumber;
            var made2 = dd.AutoBalloon5(opt) as object[];
            int k2 = made2 == null ? 0 : made2.Length;
            if (k2 == 0 && v != elev) k2 = BalloonEach(doc, mu, v, elev, circ.ContainsKey(v) ? circ[v] : null, rows, asmComps, log);
            nBalloons += k2;
            log.AppendLine("balloons " + v.GetName2() + ": " + k2);
        }
        doc.ClearSelection2(true);
        dd.ActivateSheet(sheetName);
        Label(doc, elev, "ELEVATION", 0.050);   // below the base's balloons
        doc.ForceRebuild3(false);
        dd.ActivateSheet(firstName);
        return "PARTS|" + rows + "|" + dviews.Count + "|" + nBalloons + "\n" + log.ToString();
    }

    // Balloons one by one (when automatic ballooning gives none, as in a detail view): one per distinct part seen in
    // the view, its leader on a visible edge of the part, the balloons stacked in a column to the right of the view.
    static int BalloonEach(ModelDoc2 doc, IMathUtility mu, View v, View parent, double[] circle, int rows, List<Component2> asmComps, System.Text.StringBuilder log)
    {
        var comps = v.GetVisibleComponents() as object[];
        if (comps == null) { log.AppendLine("  no visible parts in " + v.GetName2()); return 0; }
        var ol = (double[])v.GetOutline();
        var seen = new HashSet<string>();
        var missed = new HashSet<string>();
        var sm = (SelectionMgr)doc.SelectionManager;
        var notes = new List<Annotation>();
        foreach (object o in comps)
        {
            var c = o as Component2;
            if (c == null) continue;
            string key = (c.GetPathName() ?? "").ToLowerInvariant() + "|" + c.ReferencedConfiguration;
            if (seen.Contains(key)) continue;   // marked once a balloon is made: every instance may be tried
            var ents = v.GetVisibleEntities2(c, (int)swViewEntityType_e.swViewEntityType_Edge) as object[];
            if (ents == null || ents.Length == 0) continue;
            // an edge whose middle shows inside the detail circle (the view lists the part's edges outside it too)
            object pick = null;
            // A drawing view's component carries no transform: take it from the same component in the assembly
            // (the view's name has the assembly itself as its first segment)
            MathTransform ct = null;
            try { ct = c.Transform2; } catch (Exception) { }
            if (ct == null)
            {
                string vn = c.Name2 ?? "";
                foreach (Component2 ac in asmComps)
                {
                    string an = ac.Name2 ?? "";
                    if (an != "" && (vn == an || vn.EndsWith("/" + an, StringComparison.OrdinalIgnoreCase))) { try { ct = ac.Transform2; } catch (Exception) { } break; }
                }
            }
            object nearest = null, partial = null; double bestD = double.MaxValue; int nEdge = 0, nErr = 0;
            for (int pass = 0; pass < 2 && pick == null; pass++)
                foreach (object eo in ents)
                {
                    var e = eo as Edge;
                    if (e == null) continue;
                    try
                    {
                        // points along the edge (a closed edge starts and ends at the same point), tested where the
                        // detail circle is drawn on the parent view, whose transform is dependable
                        var cp = (CurveParamData)e.GetCurveParams3();
                        bool inside = false;
                        int nIn = 0, nPt = 0;
                        for (int j = 0; j <= 4; j++)
                        {
                            double u = cp.UMinValue + (cp.UMaxValue - cp.UMinValue) * j / 4.0;
                            var ev = e.Evaluate2(u, 0) as double[];
                            if (ev == null || ev.Length < 3) continue;
                            double[] pt = { ev[0], ev[1], ev[2] };
                            if (pass == 1 && ct != null) pt = (double[])((MathPoint)((MathPoint)mu.CreatePoint(pt)).MultiplyTransform(ct)).ArrayData;
                            if (circle != null && circle.Length >= 6)
                            {
                                double[] q = ToSheet(mu, parent, pt);
                                double dd2 = Math.Sqrt((q[0] - circle[3]) * (q[0] - circle[3]) + (q[1] - circle[4]) * (q[1] - circle[4])) / circle[5];
                                if (dd2 < bestD) { bestD = dd2; nearest = eo; }
                                inside = dd2 < 0.95;
                                nPt++; if (inside) nIn++;
                            }
                            else
                            {
                                double[] q = ToSheet(mu, v, pt);
                                inside = q[0] > ol[0] && q[0] < ol[2] && q[1] > ol[1] && q[1] < ol[3];
                                nPt++; if (inside) nIn++;
                            }
                        }
                        // an edge wholly inside the circle is best (the leader lands where the edge shows); one only
                        // partly inside is kept in case no part edge lies wholly inside
                        inside = nPt > 0 && nIn == nPt;
                        if (!inside && nIn > 0 && partial == null) partial = eo;
                        nEdge++;
                        if (inside) { pick = eo; break; }
                    }
                    catch (Exception) { nErr++; }
                }
            if (pick == null)
            {
                if (!missed.Contains(key) && ents.Length > 0)
                {
                    try
                    {
                        var e0 = (Edge)ents[0]; var cp0 = (CurveParamData)e0.GetCurveParams3();
                        var p0 = (double[])e0.Evaluate2(cp0.UMinValue, 0);
                        double[] raw = { p0[0], p0[1], p0[2] }, tr = ct == null ? raw : (double[])((MathPoint)((MathPoint)mu.CreatePoint(raw)).MultiplyTransform(ct)).ArrayData;
                        var ta = ct == null ? null : (double[])ct.ArrayData;
                        double[] q0 = ToSheet(mu, parent, raw), q1 = ToSheet(mu, parent, tr);
                        log.AppendLine(string.Format(IC, "      {0}: raw {1:0.000},{2:0.000},{3:0.000} -> sheet {4:0.000},{5:0.000}; with transform {6:0.000},{7:0.000},{8:0.000} -> {9:0.000},{10:0.000}; circle {11:0.000},{12:0.000} r {13:0.0000}; transform move {14}",
                            c.Name2, raw[0], raw[1], raw[2], q0[0], q0[1], tr[0], tr[1], tr[2], q1[0], q1[1], circle == null ? 0 : circle[3], circle == null ? 0 : circle[4], circle == null ? 0 : circle[5],
                            ta == null ? "-" : string.Format(IC, "{0:0.000},{1:0.000},{2:0.000}", ta[9], ta[10], ta[11])));
                    }
                    catch (Exception ex2) { log.AppendLine("      diag failed: " + ex2.Message); }
                }
                if (missed.Add(key)) log.AppendLine(string.Format(IC, "      {0}: {1} edges tried, {2} errors, nearest {3:0.00} radii", Path.GetFileNameWithoutExtension(c.GetPathName() ?? ""), nEdge, nErr, bestD));
                continue;
            }
            doc.ClearSelection2(true);
            var sd = (SelectData)sm.CreateSelectData();
            sd.View = v;
            if (!((Entity)pick).Select4(false, sd)) continue;
            var n = doc.InsertBOMBalloon2((int)swBalloonStyle_e.swBS_Circular,
                rows > 99 ? (int)swBalloonFit_e.swBF_3Chars : (int)swBalloonFit_e.swBF_2Chars,
                (int)swBalloonTextContent_e.swBalloonTextItemNumber, "", (int)swBalloonTextContent_e.swBalloonTextCustom, "") as Note;
            if (n != null) { notes.Add((Annotation)n.GetAnnotation()); seen.Add(key); }
        }
        doc.ClearSelection2(true);
        foreach (string k in missed) if (!seen.Contains(k)) log.AppendLine("    not ballooned (no edge inside the circle): " + Path.GetFileNameWithoutExtension(k.Split('|')[0]));
        // a tidy column right of the view, top to bottom in the order of the leaders' heights (no crossing leaders)
        var hy = new Dictionary<Annotation, double>();
        foreach (Annotation a in notes)
        {
            double yy = 0;
            try { var lp = a.GetLeaderPointsAtIndex(0) as double[]; if (lp != null && lp.Length >= 2) yy = lp[1]; } catch (Exception) { }
            hy[a] = yy;
        }
        notes.Sort(delegate (Annotation a1, Annotation a2) { return hy[a2].CompareTo(hy[a1]); });
        double step = 0.014, x = circle != null ? circle[0] + circle[2] + 0.025 : ol[2] + 0.020;
        double y0 = (circle != null ? circle[1] : (ol[1] + ol[3]) / 2) + step * (notes.Count - 1) / 2;
        for (int i = 0; i < notes.Count; i++)
            try { notes[i].SetPosition2(x, y0 - i * step, 0); } catch (Exception) { }
        return notes.Count;
    }

    // A detail view of parent around model point t (radius r, model metres) at 1:n, centred on sheet point (x, y).
    // The circle is sketched in the parent view; the sketch coordinates of a view are tried in the likely forms and
    // the result checked: the detail view must show t near its middle.
    internal static View DetailAt(ModelDoc2 doc, DrawingDoc dd, IMathUtility mu, View parent, double[] t, double r, double n, double x, double y, string label, System.Text.StringBuilder log)
    {
        double[] c = ToSheet(mu, parent, t);
        var sr = parent.ScaleRatio as double[];
        double vs = sr != null && sr.Length > 1 && sr[0] > 0 ? sr[1] / sr[0] : 1;
        double rs = r / vs;
        double[] o = ToSheet(mu, parent, new double[] { 0, 0, 0 });
        var tries = new List<double[]>();
        // The view sketch's own transform gives the circle's sketch coordinates (checked on the PC: other forms
        // land elsewhere). Tried twice: the first circle after another detail view is sometimes refused.
        for (int pass = 0; pass < 2; pass++)
        {
            try
            {
                var sk = parent.GetSketch() as Sketch;
                if (sk == null) continue;
                MathTransform xf = sk.ModelToSketchTransform;
                var p0 = (double[])((MathPoint)((MathPoint)mu.CreatePoint(new[] { c[0], c[1], 0.0 })).MultiplyTransform(xf)).ArrayData;
                var p1 = (double[])((MathPoint)((MathPoint)mu.CreatePoint(new[] { c[0] + rs, c[1], 0.0 })).MultiplyTransform(xf)).ArrayData;
                double rr = Math.Sqrt((p1[0] - p0[0]) * (p1[0] - p0[0]) + (p1[1] - p0[1]) * (p1[1] - p0[1]));
                tries.Add(new[] { p0[0], p0[1], rr });
            }
            catch (Exception) { }
        }
        for (int i = 0; i < tries.Count; i++)
        {
            double[] h = tries[i];
            doc.ClearSelection2(true);
            dd.ActivateSheet(((Sheet)dd.GetCurrentSheet()).GetName());
            dd.ActivateView(parent.GetName2());
            bool db = doc.SketchManager.AddToDB;
            doc.SketchManager.AddToDB = true;   // no snapping to the drawn edges
            var seg = doc.SketchManager.CreateCircleByRadius(h[0], h[1], 0, h[2]);
            doc.SketchManager.AddToDB = db;
            if (seg == null) { log.AppendLine("  try " + i + ": no circle"); continue; }
            doc.ClearSelection2(true);
            seg.Select4(false, null);
            var dv = dd.CreateDetailViewAt4(x, y, 0, 0, 1, n, label, 1, true, false, false, 5) as View;
            if (dv == null)
            {
                log.AppendLine("  try " + i + ": no view");
                doc.ClearSelection2(true);
                if (seg.Select4(false, null)) doc.EditDelete();
                continue;
            }
            doc.EditRebuild3();
            var ol = dv.GetOutline() as double[];
            double[] at = ToSheet(mu, dv, t);
            double size = 2 * r / n;
            // the outline is the drawn geometry inside the circle (smaller than the circle): the target must be inside it
            bool ok = ol != null && ol.Length >= 4
                && at[0] > ol[0] - 0.1 * size && at[0] < ol[2] + 0.1 * size && at[1] > ol[1] - 0.1 * size && at[1] < ol[3] + 0.1 * size
                && (ol[2] - ol[0]) < 1.5 * size;
            // A new detail view's transform is not always ready to read back; the circle itself is placed by the
            // sketch's own transform, so a view of the right size centred where it was asked for is also accepted.
            if (!ok && ol != null && ol.Length >= 4)
                ok = Math.Abs((ol[0] + ol[2]) / 2 - x) < 0.3 * size && Math.Abs((ol[1] + ol[3]) / 2 - y) < 0.3 * size
                    && (ol[2] - ol[0]) < 1.2 * size && (ol[2] - ol[0]) > 0.1 * size;
            log.AppendLine("  try " + i + ": outline " + (ol == null ? "-" : string.Format(IC, "{0:0.000},{1:0.000}..{2:0.000},{3:0.000}", ol[0], ol[1], ol[2], ol[3]))
                + string.Format(IC, " target {0:0.000},{1:0.000}", at[0], at[1]) + (ok ? " ok" : " wrong"));
            if (ok) { dv.SetName2("Detail " + label); return dv; }
            doc.ClearSelection2(true);
            if (doc.Extension.SelectByID2(dv.GetName2(), "DRAWINGVIEW", 0, 0, 0, false, 0, null, 0)) doc.EditDelete();
            doc.ClearSelection2(true);
        }
        return null;
    }

    // ---------------------------------------------------------------------------------------------------------
    // Flat-pattern sheet: every sheet-metal part laid flat (SOLIDWORKS flat-pattern views of the part files), each with
    // its item number, and a parts list of the flat parts only - item, description, qty, flat blank, area, weight -
    // read live from the parts (the build writes FlatSize / FlatArea / Weight into each part).
    static int flatHeader = 0;
    public static string AddFlatSheet(ISldWorks sw, IMathUtility mu, ModelDoc2 doc, ModelDoc2 asm, string asmFile, double W, double H)
    {
        var dd = (DrawingDoc)doc;
        var log = new System.Text.StringBuilder();
        double w = W / 1000, h = H / 1000;
        // the sheet-metal parts in the assembly (one entry per part file) and how many of each
        var parts = new Dictionary<string, object[]>(StringComparer.OrdinalIgnoreCase);   // path -> { qty, size, area, desc, longSide }
        var comps = ((AssemblyDoc)asm).GetComponents(false) as object[];
        if (comps != null)
            foreach (object o in comps)
            {
                var c = o as Component2;
                if (c == null || c.IsSuppressed()) continue;
                string path = c.GetPathName() ?? "";
                if (!path.EndsWith(".SLDPRT", StringComparison.OrdinalIgnoreCase)) continue;
                if (parts.ContainsKey(path)) { parts[path][0] = (int)parts[path][0] + 1; continue; }
                var md = c.GetModelDoc2() as ModelDoc2;
                if (md == null) continue;
                bool flat = false;
                for (Feature f = (Feature)md.FirstFeature(); f != null; f = (Feature)f.GetNextFeature())
                    if (f.GetTypeName2() == "FlatPattern") { flat = true; break; }
                if (!flat) continue;
                CustomPropertyManager pm = md.Extension.get_CustomPropertyManager("");
                string size = "", area = "", desc = "", rv;
                bool wr;
                pm.Get5("FlatSize", false, out rv, out size, out wr);
                pm.Get5("FlatArea", false, out rv, out area, out wr);
                pm.Get5("Description", false, out rv, out desc, out wr);
                double L = 0;
                try { L = double.Parse(size.Split('x')[0].Trim(), IC) / 1000; } catch (Exception) { }
                parts[path] = new object[] { 1, size, area, desc, L };
            }
        if (parts.Count == 0) return "FLAT|0";
        var first = (Sheet)dd.GetCurrentSheet();
        string fmt = "";
        try { fmt = first.GetTemplateName() ?? ""; } catch (Exception) { }
        string sheetName = "FLAT PATTERNS";
        if (!dd.NewSheet4(sheetName, (int)swDwgPaperSizes_e.swDwgPapersUserDefined, (int)swDwgTemplates_e.swDwgTemplateCustom,
            1, 10, true, fmt, w, h, "", 0, 0, 0, 0, 0, 0)) throw new Exception("SOLIDWORKS could not add the flat-pattern sheet.");
        dd.ActivateSheet(sheetName);

        // a small key view of the chimney (the flat-parts list is a BOM of the assembly, so it needs an assembly view)
        var key = (View)dd.CreateDrawViewFromModelView3(asmFile, "*Isometric", w - 0.06, 0.20, 0);
        string bomName = "";
        BomTableAnnotation bom = null;
        var itemOf = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        if (key != null)
        {
            var box = (double[])((AssemblyDoc)asm).GetBox(0);
            double ext = Math.Max(box[3] - box[0], Math.Max(box[4] - box[1], box[5] - box[2]));
            SetScale(doc, key, ScaleFor(ext * 1000, 180));
            key.SetName2("Key");
            Label(doc, key, "KEY (ISOMETRIC)");
            string cfg = asm.ConfigurationManager.ActiveConfiguration.Name;
            bom = (BomTableAnnotation)key.InsertBomTable4(false, w - 0.010, h - 0.010,
                (int)swBOMConfigurationAnchorType_e.swBOMConfigurationAnchor_TopRight, (int)swBomType_e.swBomType_PartsOnly,
                cfg, BomTemplate(sw), false, (int)swNumberingType_e.swNumberingType_Flat, false);
            if (bom != null)
            {
                var tbl = (TableAnnotation)bom;
                for (int c = tbl.ColumnCount - 1; c >= 0; c--)
                    if (string.Equals((tbl.get_Text(0, c) ?? "").Trim(), "PART NUMBER", StringComparison.OrdinalIgnoreCase)) tbl.DeleteColumn2(c, false);
                foreach (string[] col in new[] { new[] { "FLAT BLANK (mm)", "FlatSize" }, new[] { "AREA", "FlatArea" }, new[] { "WEIGHT (each)", "Weight" } })
                {
                    int at = tbl.ColumnCount;
                    if (tbl.InsertColumn2((int)swTableItemInsertPosition_e.swTableItemInsertPosition_Last, 0, col[0], (int)swInsertTableColumnWidthStyle_e.swInsertColumn_DefaultWidth))
                        bom.SetColumnCustomProperty(at, col[1]);
                }
                double[] wd = { 0.011, 0.085, 0.010, 0.075, 0.024, 0.024 };
                for (int c = 0; c < tbl.ColumnCount && c < wd.Length; c++) tbl.SetColumnWidth(c, wd[c], 0);
                try { var tf = (TextFormat)tbl.GetTextFormat(); tf.CharHeight = 0.0025; tf.TypeFaceName = "Arial"; tbl.SetTextFormat(false, tf); } catch (Exception) { }
                tbl.Title = "FLAT PATTERN LIST (sheet-metal parts)";
                tbl.TitleVisible = true;
                // each flat part's item number: the row whose description and flat blank are the part's
                doc.ForceRebuild3(false);
                int cDesc = -1, cFlat = -1, hr = -1;
                for (int r = 0; r < Math.Min(3, tbl.RowCount) && hr < 0; r++)   // the header row (the title may be row 0)
                    for (int c = 0; c < tbl.ColumnCount; c++)
                    {
                        string hd = (tbl.get_Text(r, c) ?? "").Trim().ToUpperInvariant();
                        if (hd.StartsWith("DESCRIPTION")) { cDesc = c; hr = r; }
                        if (hd.StartsWith("FLAT BLANK")) cFlat = c;
                    }
                flatHeader = hr;
                for (int r = hr + 1; r < tbl.RowCount && cDesc >= 0 && cFlat >= 0; r++)
                {
                    string rd = (tbl.get_Text(r, cDesc) ?? "").Trim(), rf = (tbl.get_Text(r, cFlat) ?? "").Trim();
                    if (rf == "") continue;
                    foreach (KeyValuePair<string, object[]> kv in parts)
                        if (!itemOf.ContainsKey(kv.Key) && string.Equals((string)kv.Value[3], rd, StringComparison.OrdinalIgnoreCase) && string.Equals((string)kv.Value[1], rf, StringComparison.OrdinalIgnoreCase))
                        { itemOf[kv.Key] = (tbl.get_Text(r, 0) ?? "").Trim(); break; }
                }
                try { bomName = bom.BomFeature.Name; } catch (Exception) { }
            }
        }

        // flat views in a grid left of the list, largest first
        var order = new List<string>(parts.Keys);
        order.Sort(delegate (string a, string b) { return ((double)parts[b][4]).CompareTo((double)parts[a][4]); });
        double x0 = 0.025, x1 = w - 0.010 - 0.240, y1 = h - 0.020, y0 = 0.090;
        int n = order.Count;
        int cols = Math.Max(1, (int)Math.Ceiling(Math.Sqrt(n * (x1 - x0) / (y1 - y0))));
        int rows = (int)Math.Ceiling(n / (double)cols);
        double cw = (x1 - x0) / cols, ch = (y1 - y0) / rows;
        int made = 0;
        for (int i = 0; i < n; i++)
        {
            string path = order[i];
            double cx = x0 + cw * (i % cols + 0.5), cy = y1 - ch * (i / cols + 0.45);
            View v = null;
            try { v = (View)dd.CreateFlatPatternViewFromModelView3(path, "", cx, cy, 0, false, false); } catch (Exception) { }
            if (v == null) { log.AppendLine("  no flat view: " + Path.GetFileNameWithoutExtension(path)); continue; }
            double L = Math.Max((double)parts[path][4], 0.05);
            SetScale(doc, v, ScaleFor(L * 1000, Math.Min(cw, ch) * 1000 * 0.70));
            try { v.Position = new double[] { cx, cy }; } catch (Exception) { }
            made++;
            // label: item balloon and the flat data under the view
            string item = itemOf.ContainsKey(path) ? itemOf[path] : "";
            string desc = (string)parts[path][3];
            string txt = (item == "" ? "" : "ITEM " + item + " - ") + desc + "\r\nBLANK " + parts[path][1] + ", AREA " + parts[path][2] + ", QTY " + parts[path][0] + "\r\n" + ScaleText(v);
            doc.ClearSelection2(true);
            dd.ActivateSheet(sheetName);
            var note = (Note)doc.InsertNote(txt);
            if (note != null)
            {
                var ann = (Annotation)note.GetAnnotation();
                var tf = (TextFormat)ann.GetTextFormat(0); tf.CharHeight = 0.0028; tf.TypeFaceName = "Arial"; ann.SetTextFormat(0, false, tf);
                note.SetTextJustification((int)swTextJustification_e.swTextJustificationCenter);
                ann.SetLeader3((int)swLeaderStyle_e.swNO_LEADER, 0, true, false, false, false);
                ann.SetPosition2(cx, cy - ch * 0.40, 0);
            }
            if (item != "")
            {
                var bn = (Note)doc.InsertNote(item);
                if (bn != null)
                {
                    bn.SetBalloon((int)swBalloonStyle_e.swBS_Circular, (int)swBalloonFit_e.swBF_2Chars);
                    var ba = (Annotation)bn.GetAnnotation();
                    ba.SetLeader3((int)swLeaderStyle_e.swNO_LEADER, 0, true, false, false, false);
                    ba.SetPosition2(cx - cw * 0.42, cy + ch * 0.38, 0);
                }
            }
        }
        doc.ClearSelection2(true);
        doc.ForceRebuild3(false);
        // only the flat parts' rows: SOLIDWORKS keeps hidden BOM rows on the printed sheet, so the list is written as a
        // table of its own from the parts' properties (made afresh every build), and the full parts BOM removed
        if (bom != null)
        {
            var rowsOut = new List<string[]>();
            var tbl = (TableAnnotation)bom;
            int hr = Math.Max(0, flatHeader), cFlat = -1, cDesc = -1, cQty = -1, cArea = -1, cWt = -1;
            for (int c = 0; c < tbl.ColumnCount; c++)
            {
                string hd = (tbl.get_Text(hr, c) ?? "").Trim().ToUpperInvariant();
                if (hd.StartsWith("FLAT BLANK")) cFlat = c; else if (hd.StartsWith("DESCRIPTION")) cDesc = c;
                else if (hd.StartsWith("QTY")) cQty = c; else if (hd.StartsWith("AREA")) cArea = c; else if (hd.StartsWith("WEIGHT")) cWt = c;
            }
            for (int r = hr + 1; r < tbl.RowCount && cFlat >= 0; r++)
            {
                string fb = (tbl.get_Text(r, cFlat) ?? "").Trim();
                if (fb == "") continue;
                Func<int, string> T = delegate (int c) { return c < 0 ? "" : (tbl.get_Text(r, c) ?? "").Trim(); };
                rowsOut.Add(new[] { T(0), T(cDesc), T(cQty), fb, T(cArea), T(cWt) });
            }
            // remove the parts BOM (it was only read for the item numbers, which match the PARTS sheet)
            try
            {
                Feature bf = bom.BomFeature.GetFeature();
                doc.ClearSelection2(true);
                if (bf != null && bf.Select2(false, 0)) doc.EditDelete();
                doc.ClearSelection2(true);
            }
            catch (Exception) { }
            var gt = dd.InsertTableAnnotation2(false, w - 0.010 - 0.235, h - 0.010, (int)swBOMConfigurationAnchorType_e.swBOMConfigurationAnchor_TopLeft, "", rowsOut.Count + 1, 6);
            if (gt != null)
            {
                string[] head = { "ITEM NO.", "DESCRIPTION", "QTY", "FLAT BLANK (mm)", "AREA (each)", "WEIGHT (each)" };
                for (int c = 0; c < 6; c++) gt.set_Text(0, c, head[c]);
                for (int r = 0; r < rowsOut.Count; r++) for (int c = 0; c < 6; c++) gt.set_Text(r + 1, c, rowsOut[r][c]);
                double[] wd = { 0.012, 0.080, 0.010, 0.075, 0.026, 0.024 };
                for (int c = 0; c < 6; c++) gt.SetColumnWidth(c, wd[c], 0);
                try { var tf = (TextFormat)gt.GetTextFormat(); tf.CharHeight = 0.0025; tf.TypeFaceName = "Arial"; gt.SetTextFormat(false, tf); } catch (Exception) { }
                for (int r = 0; r <= rowsOut.Count; r++) { try { gt.SetLockRowHeight(r, false); gt.SetRowHeight(r, r == 0 ? 0.008 : 0.0055, 0); } catch (Exception) { } }
                gt.Title = "FLAT PATTERN LIST (sheet-metal parts)";
                gt.TitleVisible = true;
            }
            log.AppendLine("flat list: " + rowsOut.Count + " flat parts listed; " + itemOf.Count + " of " + parts.Count + " parts numbered");
        }
        try { dd.ActivateSheet(first.GetName()); } catch (Exception) { }
        return "FLAT|" + made + "|" + n + "\n" + log.ToString();
    }
}
