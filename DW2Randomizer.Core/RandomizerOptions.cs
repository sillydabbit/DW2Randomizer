namespace DW2Randomizer.Core
{
    /// <summary>Every setting that affects the generated ROM. Property names match the old form controls.</summary>
    public class RandomizerOptions
    {
        public string Seed = "";
        public string PrinceName = "Bran";
        public string PrincessName = "Peta";

        public bool ChangeStatsToRemix;
        public bool XPRandomize;
        public bool GPRandomize;
        public bool Map;
        public bool SmallMap;
        public bool Equipment;
        public bool WhoCanEquip;
        public bool EquipEffects;
        public bool MonsterStats;
        public bool MonsterZones;
        public bool SpellLearning;
        public bool SpellStrengths;
        public bool HeroStats;
        public bool HeroStores;
        public bool Treasures;
        public bool SpeedHacks;
        public bool Experimental;
        public bool SpeedWaitMusic;
        public bool MonsterResists;
        public bool MonsterPatterns;
        public bool AllDogs;

        /// <summary>1 = slight, 2 = moderate, 3 = heavy, 4 = insane.</summary>
        public int Intensity = 4;
        public string GPReq = "100%";
        public string XPReq = "100%";
        public string EncounterRate = "100%";

        /// <summary>Reads a flag string the same way the form's flag box does. AllDogs and names are not part of flags.</summary>
        public static RandomizerOptions FromFlags(string flags, string seed)
        {
            var o = new RandomizerOptions { Seed = seed };
            o.ChangeStatsToRemix = flags.Contains("R");
            o.XPRandomize = flags.Contains("X");
            o.GPRandomize = flags.Contains("G");
            o.Map = flags.Contains("U");
            o.SmallMap = flags.Contains("u");
            o.Equipment = flags.Contains("Q");
            o.WhoCanEquip = flags.Contains("W");
            o.EquipEffects = flags.Contains("E");
            o.MonsterStats = flags.Contains("M");
            o.MonsterZones = flags.Contains("Z");
            o.SpellLearning = flags.Contains("L");
            o.SpellStrengths = flags.Contains("S");
            o.HeroStats = flags.Contains("H");
            o.HeroStores = flags.Contains("C");
            o.Treasures = flags.Contains("T");
            o.SpeedHacks = flags.Contains("A");
            o.Experimental = flags.Contains("a");
            o.SpeedWaitMusic = flags.Contains("m");
            o.MonsterResists = flags.Contains("V");
            o.MonsterPatterns = flags.Contains("Y");

            if (flags.Contains("r1")) o.Intensity = 1;
            if (flags.Contains("r2")) o.Intensity = 2;
            if (flags.Contains("r3")) o.Intensity = 3;
            if (flags.Contains("r4")) o.Intensity = 4;
            o.GPReq = flags.Contains("g1") ? "75%" : flags.Contains("g2") ? "50%" : flags.Contains("g3") ? "33%" : "100%";
            o.XPReq = flags.Contains("x1") ? "75%" : flags.Contains("x2") ? "50%" : flags.Contains("x3") ? "33%" : "100%";
            o.EncounterRate = flags.Contains("e1") ? "300%" : flags.Contains("e2") ? "200%" : flags.Contains("e3") ? "150%" :
                flags.Contains("e4") ? "75%" : flags.Contains("e5") ? "50%" : flags.Contains("e6") ? "33%" : flags.Contains("e7") ? "25%" : "100%";
            return o;
        }
    }
}
