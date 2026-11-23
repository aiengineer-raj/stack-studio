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

    static double[] ToSheet(IMathUtility mu, View v, double[] p)
    {
        var pt = (MathPoint)mu.CreatePoint(new double[] { p[0], p[1], p[2] });
        var xf = (MathTransform)v.ModelToViewTransform;
        var r = (MathPoint)pt.MultiplyTransform(xf);
        return (double[])r.ArrayData;
    }

    // Moves a view so that model point p lands on sheet point (x, y).
    static void Move(View v, IMathUtility mu, double[] p, double x, double y)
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
    static void SetScale(ModelDoc2 doc, View v, int n)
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

    static void Label(ModelDoc2 doc, View v, string text)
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
        ann.SetPosition2((o[0] + o[2]) / 2, o[1] - 0.006, 0);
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
}
