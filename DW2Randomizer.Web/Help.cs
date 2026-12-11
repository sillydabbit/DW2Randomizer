namespace DW2Randomizer.Web
{
    /// <summary>What each option does, shown in the OPTIONS help box and as tooltips.</summary>
    public static class Help
    {
        public const string Seed = "Any whole number. The same seed and flags always make the same ROM, so racers can share them.";
        public const string Flags = "Every option as one short code. Paste flags from a race or friend here; the boxes update to match.";
        public const string Intensity = "How far randomized values can stray from the originals. Light stays close; Ludicrous! can go anywhere.";

        public const string Remix = "Before anything is randomized, swaps every monster's stats and the power, price and who-can-equip of every weapon and armor for the randomizer's rebalanced \"remix\" values.";
        public const string XPReq = "Scales the experience needed for each level. 50% means you level up twice as fast.";
        public const string GPReq = "Scales what weapons and armor cost in shops.";
        public const string Encounters = "Scales how often random battles happen. 25% is a quarter as many fights.";
        public const string Hat = "How much the Mysterious Hat cuts the MP cost of spells cast in battle. 25% is the original game. Spells never drop below 1 MP.";
        public const string FieldHat = "How much the Mysterious Hat cuts the MP cost of spells cast outside battle. In the original game it does nothing there (Off). Spells never drop below 1 MP.";
        public const string Names = "The Prince of Cannock's and Princess of Moonbrooke's names. Not part of the flags.";
        public const string XP = "Each monster gives a random amount of experience.";
        public const string GP = "Each monster drops a random amount of gold.";
        public const string MenuWrap = "Menu cursors wrap around: pressing up on the top choice jumps to the bottom one, and down on the bottom choice jumps to the top. Left and right work as in the original game.";
        public const string SpeedHacks = "Battles move faster: shorter flashes and shaking, quicker turns, and nearly instant running away.";
        public const string TextSpeed = "Messages print faster.";
        public const string WaitMusic = "Shortens the fades and the inn, revival and victory jingles.";
        public const string Dogs = "Every townsperson becomes a dog. Just for fun; not part of the flags.";

        public const string Map = "Builds a brand-new world: continents, towns, castles, caves and shrines all move.";
        public const string SmallMap = "Makes the new world 128x128, a quarter the size of the normal map. Only works with MAP (U).";
        public const string Equipment = "Randomizes the power and price of weapons, armor, shields and helmets.";
        public const string WhoCanEquip = "Randomizes which heroes can use each weapon and armor.";
        public const string EquipEffects = "Randomizes which spell or effect an item has when used in battle.";
        public const string MonsterStats = "Randomizes monster HP, attack, defense, agility and evasion.";
        public const string MonsterZones = "Randomizes which monsters appear where. The early areas keep weaker monsters.";
        public const string SpellLearning = "Randomizes which spells the Prince of Cannock and Princess of Moonbrooke learn, and at what level.";
        public const string SpellStrengths = "Randomizes how strong each spell is and what it costs in MP.";
        public const string HeroStats = "Randomizes the heroes' starting stats and how they grow each level.";
        public const string Stores = "Randomizes what each shop sells.";
        public const string Treasures = "Randomizes chests and hidden items. Key items always show up before you need them.";
        public const string Resists = "Randomizes which spells each monster resists.";
        public const string Patterns = "Randomizes the attacks and spells monsters use in battle.";

        public const string Standard = "The flags the community races with: RXGUuQMZLSHCTAamVYr3g2x2e7.";
        public const string Ultra = "Turns on every randomization except equip effects, with Ridiculous randomness and 33% XP, gold and encounters.";
    }
}
