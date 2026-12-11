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
        /// <summary>Menu cursors wrap from the last row to the first and back (flag w).</summary>
        public bool MenuWrap;
        public bool MonsterResists;
        public bool MonsterPatterns;
        public bool AllDogs;

        /// <summary>1 = slight, 2 = moderate, 3 = heavy, 4 = insane.</summary>
        public int Intensity = 4;
        public string GPReq = "100%";
        public string XPReq = "100%";
        public string EncounterRate = "100%";
        /// <summary>How much the Mysterious Hat cuts MP costs in battle: "25%" (the game's own table), "50%", "75%" or "Off".</summary>
        public string HatStrength = "25%";
        /// <summary>How much the Mysterious Hat cuts MP costs outside battle: "Off" (the game's own behavior), "25%", "50%" or "75%".</summary>
        public string FieldHatStrength = "Off";

        internal RandomizerOptions Copy() => (RandomizerOptions)MemberwiseClone();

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
            o.MenuWrap = flags.Contains("w");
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
            o.HatStrength = flags.Contains("h1") ? "50%" : flags.Contains("h2") ? "75%" : flags.Contains("h3") ? "Off" : "25%";
            o.FieldHatStrength = flags.Contains("f1") ? "25%" : flags.Contains("f2") ? "50%" : flags.Contains("f3") ? "75%" : "Off";
            return o;
        }

        /// <summary>Builds the flag string the same way the form's checkboxes do, in the same order.</summary>
        public string ToFlags()
        {
            string flags = "";
            if (ChangeStatsToRemix) flags += "R";
            if (XPRandomize) flags += "X";
            if (GPRandomize) flags += "G";
            if (Map) flags += "U";
            if (SmallMap) flags += "u";
            if (Equipment) flags += "Q";
            if (WhoCanEquip) flags += "W";
            if (EquipEffects) flags += "E";
            if (MonsterStats) flags += "M";
            if (MonsterZones) flags += "Z";
            if (SpellLearning) flags += "L";
            if (SpellStrengths) flags += "S";
            if (HeroStats) flags += "H";
            if (HeroStores) flags += "C";
            if (Treasures) flags += "T";
            if (SpeedHacks) flags += "A";
            if (Experimental) flags += "a";
            if (SpeedWaitMusic) flags += "m";
            if (MenuWrap) flags += "w";
            if (MonsterResists) flags += "V";
            if (MonsterPatterns) flags += "Y";

            flags += Intensity == 1 ? "r1" : Intensity == 2 ? "r2" : Intensity == 3 ? "r3" : "r4";
            flags += GPReq == "75%" ? "g1" : GPReq == "50%" ? "g2" : GPReq == "33%" ? "g3" : "";
            flags += XPReq == "75%" ? "x1" : XPReq == "50%" ? "x2" : XPReq == "33%" ? "x3" : "";
            flags += EncounterRate == "300%" ? "e1" : EncounterRate == "200%" ? "e2" : EncounterRate == "150%" ? "e3" :
                EncounterRate == "75%" ? "e4" : EncounterRate == "50%" ? "e5" : EncounterRate == "33%" ? "e6" :
                EncounterRate == "25%" ? "e7" : "";
            flags += HatStrength == "50%" ? "h1" : HatStrength == "75%" ? "h2" : HatStrength == "Off" ? "h3" : "";
            flags += FieldHatStrength == "25%" ? "f1" : FieldHatStrength == "50%" ? "f2" : FieldHatStrength == "75%" ? "f3" : "";
            return flags;
        }
    }
}
