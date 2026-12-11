using System;
using System.Windows.Forms;
using System.Security.Cryptography;
using System.IO;
using System.Collections.Generic;
using System.Linq;
using DW2Randomizer.Core;

namespace DW2Randomizer
{
    public partial class Form1 : Form
    {
        byte[] romData;
        byte[] romData2;
        bool loading = true;

        public Form1()
        {
            InitializeComponent();
        }

        private void btnBrowse_Click(object sender, EventArgs e)
        {
            OpenFileDialog openFileDialog1 = new OpenFileDialog();

            openFileDialog1.InitialDirectory = "c:\\";
            openFileDialog1.Filter = "txt files (*.txt)|*.txt|All files (*.*)|*.*";
            openFileDialog1.FilterIndex = 2;
            openFileDialog1.RestoreDirectory = true;

            if (openFileDialog1.ShowDialog() == DialogResult.OK)
            {
                txtFileName.Text = openFileDialog1.FileName;
                runChecksum();
            }
        }

        private void runChecksum()
        {
            try
            {
                using (var md5 = SHA1.Create())
                {
                    using (var stream = File.OpenRead(txtFileName.Text))
                    {
                        lblSHAChecksum.Text = BitConverter.ToString(md5.ComputeHash(stream)).ToLower().Replace("-", "");
                    }
                }
            } catch
            {
                lblSHAChecksum.Text = "????????????????????????????????????????";
            }
        }

        private void Form1_Load(object sender, EventArgs e)
        {
            loading = true;
            txtSeed.Text = (DateTime.Now.Ticks % 2147483647).ToString();

            try
            {
                using (TextReader reader = File.OpenText("lastFile.txt"))
                {
                    txtFileName.Text = reader.ReadLine();
                    runChecksum();
                    txtCompare.Text = reader.ReadLine();
                    txtSeed.Text = reader.ReadLine();
                    txtFlags.Text = reader.ReadLine();
                    txtPrinceName.Text = reader.ReadLine();
                    txtPrincessName.Text = reader.ReadLine();
                    chkAllDogs.Checked = (reader.ReadLine() == "Y");
                    // flagLoad(); <---- This gets called via the previous line.
                }
            }
            catch
            {
                // ignore error
                txtPrinceName.Text = "Bran";
                txtPrincessName.Text = "Peta";
            } finally
            {
                loading = false;
            }
        }

        private void btnNewSeed_Click(object sender, EventArgs e)
        {
            txtSeed.Text = (DateTime.Now.Ticks % 2147483647).ToString();
        }

        private void btnRandomize_Click(object sender, EventArgs e)
        {
            if (Array.IndexOf(Randomizer.VanillaSha1s, lblSHAChecksum.Text) < 0)
            {
                if (MessageBox.Show("The checksum of the ROM does not match the required checksum.  Patch anyway?", "Checksum mismatch", MessageBoxButtons.YesNo) == DialogResult.No)
                    return;
            }

            if (!loadRom())
                return;

            RandomizerResult result = Randomizer.Generate(optionsFromForm(), romData);
            foreach (string warning in result.Warnings)
                MessageBox.Show(warning);

            if (result.TextStrings != null)
            {
                using (StreamWriter writer = File.CreateText(Path.Combine(Path.GetDirectoryName(txtFileName.Text), "DW2Strings.txt")))
                {
                    int lnJ = 1;
                    foreach (string word in result.TextStrings)
                    {
                        writer.WriteLine(lnJ.ToString("X3") + "-" + word);
                        lnJ++;
                    }
                }
                return;
            }

            string finalFile = Path.Combine(Path.GetDirectoryName(txtFileName.Text), "DW2Random_" + txtSeed.Text + "_" + txtFlags.Text + ".nes");
            File.WriteAllBytes(finalFile, result.Rom);
            lblIntensityDesc.Text = "ROM hacking complete!  (" + finalFile + ")";
            txtCompare.Text = finalFile;
            using (var sha1 = SHA1.Create())
                lblNewChecksum.Text = BitConverter.ToString(sha1.ComputeHash(result.ChecksumRom)).ToLower().Replace("-", "");
        }

        private RandomizerOptions optionsFromForm()
        {
            return new RandomizerOptions
            {
                Seed = txtSeed.Text,
                PrinceName = txtPrinceName.Text,
                PrincessName = txtPrincessName.Text,
                ChangeStatsToRemix = chkChangeStatsToRemix.Checked,
                XPRandomize = chkXPRandomize.Checked,
                GPRandomize = chkGPRandomize.Checked,
                Map = chkMap.Checked,
                SmallMap = chkSmallMap.Checked,
                Equipment = chkEquipment.Checked,
                WhoCanEquip = chkWhoCanEquip.Checked,
                EquipEffects = chkEquipEffects.Checked,
                MonsterStats = chkMonsterStats.Checked,
                MonsterZones = chkMonsterZones.Checked,
                SpellLearning = chkSpellLearning.Checked,
                SpellStrengths = chkSpellStrengths.Checked,
                HeroStats = chkHeroStats.Checked,
                HeroStores = chkHeroStores.Checked,
                Treasures = chkTreasures.Checked,
                SpeedHacks = chkSpeedHacks.Checked,
                Experimental = chkExperimental.Checked,
                SpeedWaitMusic = chkSpeedWaitMusic.Checked,
                MenuWrap = chkMenuWrap.Checked,
                MonsterResists = chkMonsterResists.Checked,
                MonsterPatterns = chkMonsterPatterns.Checked,
                AllDogs = chkAllDogs.Checked,
                Intensity = radSlightIntensity.Checked ? 1 : radModerateIntensity.Checked ? 2 : radHeavyIntensity.Checked ? 3 : 4,
                GPReq = (string)cboGPReq.SelectedItem,
                XPReq = (string)cboXPReq.SelectedItem,
                EncounterRate = (string)cboEncounterRate.SelectedItem,
                HatStrength = (string)cboHatStrength.SelectedItem,
                FieldHatStrength = (string)cboFieldHatStrength.SelectedItem
            };
        }

        private bool loadRom(bool extra = false)
        {
            try
            {
                romData = File.ReadAllBytes(txtFileName.Text);
                Randomizer.NormalizeHeader(romData);
                if (extra)
                {
                    romData2 = File.ReadAllBytes(txtCompare.Text);
                    Randomizer.NormalizeHeader(romData2);
                }
            }
            catch
            {
                MessageBox.Show("Empty file name(s) or unable to open files.  Please verify the files exist.");
                return false;
            }
            return true;
        }

        private void btnCompare_Click(object sender, EventArgs e)
        {
            if (!loadRom(true)) return;
            using (StreamWriter writer = File.CreateText(Path.Combine(Path.GetDirectoryName(txtFileName.Text), "DW2Compare.txt")))
            {
                for (int lnI = 0; lnI < 82; lnI++)
                    compareComposeString("monsters" + (lnI + 1).ToString("X2"), writer, (0x13805 + (15 * lnI)), 15);

                compareComposeString("midenhallEXP", writer, 0x13cd3, 100);
                compareComposeString("cannockEXP", writer, 0x13d35, 90);
                compareComposeString("moonbrookeEXP", writer, 0x13d8d, 70);
                compareComposeString("goldReq", writer, 0x1a00e, 126);

                compareComposeString("dewsyarn", writer, 0x19b5c, 1);
                compareComposeString("treasuresMiden", writer, 0x19e41, 20, 4);
                compareComposeString("treasuresCannock", writer, 0x19e59, 4, 4);
                compareComposeString("treasuresOsterfair", writer, 0x19e5d, 8, 4);
                compareComposeString("treasuresZahan1", writer, 0x19e65, 4, 4);
                compareComposeString("treasuresZahan2", writer, 0x19f32, 4, 4);
                compareComposeString("treasuresCharlock1", writer, 0x19eb5, 4, 4);
                compareComposeString("treasuresCharlock2", writer, 0x19e69, 16, 4);
                compareComposeString("treasuresLake", writer, 0x19e79, 29, 4);
                compareComposeString("treasuresSea", writer, 0x19e95, 33, 4);
                compareComposeString("treasuresRhone", writer, 0x19eb9, 33, 4);
                compareComposeString("treasuresSpring", writer, 0x19ed9, 13, 4);
                compareComposeString("treasuresMoon", writer, 0x19ee5, 21, 4);
                compareComposeString("treasuresLighthouse", writer, 0x19ef9, 21, 4);
                compareComposeString("treasuresWind", writer, 0x19f0d, 13, 4);
                compareComposeString("oddTreasure(1/9/13/16)", writer, 0x19f1a, 20, 4);

                for (int lnI = 0; lnI < 8; lnI++)
                    compareComposeString("weaponContents" + lnI.ToString("X2"), writer, 0x19f9a + (6 * lnI), 6);
                for (int lnI = 0; lnI < 11; lnI++)
                    compareComposeString("itemContents" + lnI.ToString("X2"), writer, 0x19f9a + 48 + (6 * lnI), 6);
                for (int lnI = 0; lnI < 68; lnI++)
                    compareComposeString("monsterZones" + lnI.ToString("X2"), writer, (0x10519 + (6 * lnI)), 6);
                for (int lnI = 0; lnI < 19; lnI++)
                    compareComposeString("monsterSpecial" + lnI.ToString("X2"), writer, (0x106b1 + (4 * lnI)), 4);
                for (int lnI = 0; lnI < 13; lnI++)
                    compareComposeString("monsterBoss" + lnI.ToString("X2"), writer, (0x10356 + (4 * lnI)), 4);
                compareComposeString("statStart", writer, 0x13dd1, 12);
                for (int lnI = 0; lnI < 35; lnI++)
                    compareComposeString("statUps" + lnI.ToString(), writer, 0x13ddd + (6 * lnI), 6);
                for (int lnI = 0; lnI < 10; lnI++)
                    compareComposeString("statUps" + (lnI + 35).ToString(), writer, 0x13ddd + 210 + (4 * lnI), 4);
                for (int lnI = 0; lnI < 5; lnI++)
                    compareComposeString("statUps" + (lnI + 45).ToString(), writer, 0x13ddd + 250 + (2 * lnI), 2);
                compareComposeString("spellLearning", writer, 0x13edb, 32);
                compareComposeString("spellsLearned", writer, 0x1ae76, 32);
                for (int lnI = 0; lnI < 28; lnI++)
                    compareComposeString("spellStats" + (lnI).ToString(), writer, 0x127d5 + (5 * lnI), 5);
                compareComposeString("spellCmd", writer, 0x13528, 28);
                compareComposeString("spellFieldHeal", writer, 0x18be0, 16, 8);
                compareComposeString("spellFieldMedical", writer, 0x19602, 1);

                compareComposeString("start1", writer, 0x3c79f, 8);
                compareComposeString("start2", writer, 0x3c79f + 8, 8);
                compareComposeString("start3", writer, 0x3c79f + 16, 8);
                compareComposeString("weapons", writer, 0x13efb, 16);
                compareComposeString("weaponcost (2.3)", writer, 0x1a00e, 32);
                compareComposeString("armor", writer, 0x13efb + 16, 11);
                compareComposeString("armorcost (2.4)", writer, 0x1a00e + 32, 22);
                compareComposeString("shields", writer, 0x13efb + 27, 5);
                compareComposeString("shieldcost (2.8)", writer, 0x1a00e + 54, 10);
                compareComposeString("helmets", writer, 0x13efb + 32, 3);
                compareComposeString("helmetcost (3.0)", writer, 0x1a00e + 64, 6);
            }
            lblIntensityDesc.Text = "Comparison complete!  (DW2Compare.txt)";
        }

        private StreamWriter compareComposeString(string intro, StreamWriter writer, int startAddress, int length, int skip = 1)
        {
            string final = "";
            string final2 = "";
            for (int lnI = 0; lnI < length; lnI += skip)
            {
                final += romData[startAddress + lnI].ToString("X2") + " ";
                final2 += romData2[startAddress + lnI].ToString("X2") + " ";
            }
            writer.WriteLine(intro);
            writer.WriteLine(final);
            writer.WriteLine(final2);
            writer.WriteLine();
            return writer;
        }

        private void Form1_FormClosing(object sender, FormClosingEventArgs e)
        {
            if (txtFileName.Text != "")
                using (StreamWriter writer = File.CreateText("lastFile.txt"))
                {
                    writer.WriteLine(txtFileName.Text);
                    writer.WriteLine(txtCompare.Text);
                    writer.WriteLine(txtSeed.Text);
                    writer.WriteLine(txtFlags.Text);
                    writer.WriteLine(txtPrinceName.Text);
                    writer.WriteLine(txtPrincessName.Text);
                    writer.WriteLine(chkAllDogs.Checked ? "Y" : "N");
                }
        }

        private void txtFileName_Leave(object sender, EventArgs e)
        {
            runChecksum();
        }

        private void btnCompareBrowse_Click(object sender, EventArgs e)
        {
            OpenFileDialog openFileDialog1 = new OpenFileDialog();

            openFileDialog1.InitialDirectory = "c:\\";
            openFileDialog1.Filter = "txt files (*.txt)|*.txt|All files (*.*)|*.*";
            openFileDialog1.FilterIndex = 2;
            openFileDialog1.RestoreDirectory = true;

            if (openFileDialog1.ShowDialog() == DialogResult.OK)
                txtCompare.Text = openFileDialog1.FileName;
        }

        private void txtFlags_TextChanged(object sender, EventArgs e)
        {
            flagLoad();
        }

        private void flagLoad()
        {
			loading = true;
            // set checkboxes based on flags entered.
            chkChangeStatsToRemix.Checked = (txtFlags.Text.Contains("R"));
            chkXPRandomize.Checked = (txtFlags.Text.Contains("X"));
            chkGPRandomize.Checked = (txtFlags.Text.Contains("G"));
            chkMap.Checked = (txtFlags.Text.Contains("U"));
            chkSmallMap.Checked = (txtFlags.Text.Contains("u"));
            chkEquipment.Checked = (txtFlags.Text.Contains("Q"));
            chkWhoCanEquip.Checked = (txtFlags.Text.Contains("W"));
            chkEquipEffects.Checked = (txtFlags.Text.Contains("E"));
            chkMonsterStats.Checked = (txtFlags.Text.Contains("M"));
            chkMonsterZones.Checked = (txtFlags.Text.Contains("Z"));
            chkSpellLearning.Checked = (txtFlags.Text.Contains("L"));
            chkSpellStrengths.Checked = (txtFlags.Text.Contains("S"));
            chkHeroStats.Checked = (txtFlags.Text.Contains("H"));
            chkHeroStores.Checked = (txtFlags.Text.Contains("C"));
            chkTreasures.Checked = (txtFlags.Text.Contains("T"));
            chkSpeedHacks.Checked = (txtFlags.Text.Contains("A"));
            chkExperimental.Checked = (txtFlags.Text.Contains("a"));
            chkSpeedWaitMusic.Checked = (txtFlags.Text.Contains("m"));
            chkMenuWrap.Checked = (txtFlags.Text.Contains("w"));
            chkMonsterResists.Checked = (txtFlags.Text.Contains("V"));
            chkMonsterPatterns.Checked = (txtFlags.Text.Contains("Y"));

            if (txtFlags.Text.Contains("r1")) radSlightIntensity.Checked = true;
            if (txtFlags.Text.Contains("r2")) radModerateIntensity.Checked = true;
            if (txtFlags.Text.Contains("r3")) radHeavyIntensity.Checked = true;
            if (txtFlags.Text.Contains("r4")) radInsaneIntensity.Checked = true;
            cboGPReq.SelectedItem = (txtFlags.Text.Contains("g1") ? "75%" : txtFlags.Text.Contains("g2") ? "50%" : txtFlags.Text.Contains("g3") ? "33%" : "100%");
            cboXPReq.SelectedItem = (txtFlags.Text.Contains("x1") ? "75%" : txtFlags.Text.Contains("x2") ? "50%" : txtFlags.Text.Contains("x3") ? "33%" : "100%");
			cboEncounterRate.SelectedItem = (txtFlags.Text.Contains("e1") ? "300%" : txtFlags.Text.Contains("e2") ? "200%" : txtFlags.Text.Contains("e3") ? "150%" : 
            txtFlags.Text.Contains("e4") ? "75%" : txtFlags.Text.Contains("e5") ? "50%" : txtFlags.Text.Contains("e6") ? "33%" : txtFlags.Text.Contains("e7") ? "25%" : "100%");
            cboHatStrength.SelectedItem = (txtFlags.Text.Contains("h1") ? "50%" : txtFlags.Text.Contains("h2") ? "75%" : txtFlags.Text.Contains("h3") ? "Off" : "25%");
            cboFieldHatStrength.SelectedItem = (txtFlags.Text.Contains("f1") ? "25%" : txtFlags.Text.Contains("f2") ? "50%" : txtFlags.Text.Contains("f3") ? "75%" : "Off");
			loading = false;
        }

        private void determineFlag()
        {
            if (loading)
                return;

            string flags = "";
            if (chkChangeStatsToRemix.Checked)
                flags += "R";
            if (chkXPRandomize.Checked)
                flags += "X";
            if (chkGPRandomize.Checked)
                flags += "G";
            if (chkMap.Checked)
                flags += "U";
            if (chkSmallMap.Checked)
                flags += "u";
            if (chkEquipment.Checked)
                flags += "Q";
            if (chkWhoCanEquip.Checked)
                flags += "W";
            if (chkEquipEffects.Checked)
                flags += "E";
            if (chkMonsterStats.Checked)
                flags += "M";
            if (chkMonsterZones.Checked)
                flags += "Z";
            if (chkSpellLearning.Checked)
                flags += "L";
            if (chkSpellStrengths.Checked)
                flags += "S";
            if (chkHeroStats.Checked)
                flags += "H";
            if (chkHeroStores.Checked)
                flags += "C";
            if (chkTreasures.Checked)
                flags += "T";
            if (chkSpeedHacks.Checked)
                flags += "A";
            if (chkExperimental.Checked)
                flags += "a";
            if (chkSpeedWaitMusic.Checked)
                flags += "m";
            if (chkMenuWrap.Checked)
                flags += "w";
            if (chkMonsterResists.Checked)
                flags += "V";
            if (chkMonsterPatterns.Checked)
                flags += "Y";

            flags += (radSlightIntensity.Checked ? "r1" : radModerateIntensity.Checked ? "r2" : radHeavyIntensity.Checked ? "r3" : "r4");
            flags += ((string)cboGPReq.SelectedItem == "75%" ? "g1" : (string)cboGPReq.SelectedItem == "50%" ? "g2" : (string)cboGPReq.SelectedItem == "33%" ? "g3" : "");
            flags += ((string)cboXPReq.SelectedItem == "75%" ? "x1" : (string)cboXPReq.SelectedItem == "50%" ? "x2" : (string)cboXPReq.SelectedItem == "33%" ? "x3" : "");
            flags += ((string)cboEncounterRate.SelectedItem == "300%" ? "e1" : (string)cboEncounterRate.SelectedItem == "200%" ? "e2" : (string)cboEncounterRate.SelectedItem == "150%" ? "e3" : 
                (string)cboEncounterRate.SelectedItem == "75%" ? "e4" : (string)cboEncounterRate.SelectedItem == "50%" ? "e5" : (string)cboEncounterRate.SelectedItem == "33%" ? "e6" : 
                (string)cboEncounterRate.SelectedItem == "25%" ? "e7" : "");
            flags += ((string)cboHatStrength.SelectedItem == "50%" ? "h1" : (string)cboHatStrength.SelectedItem == "75%" ? "h2" : (string)cboHatStrength.SelectedItem == "Off" ? "h3" : "");
            flags += ((string)cboFieldHatStrength.SelectedItem == "25%" ? "f1" : (string)cboFieldHatStrength.SelectedItem == "50%" ? "f2" : (string)cboFieldHatStrength.SelectedItem == "75%" ? "f3" : "");
            txtFlags.Text = flags;
        }

        private void determineFlags(object sender, EventArgs e)
        {
            determineFlag();
        }

		private void determineChecks()
		{

		}

        private void btnUltraRando_Click(object sender, EventArgs e)
        {
            chkMap.Checked = true;
            chkSmallMap.Checked = true;
            chkEquipment.Checked = true;
            chkEquipEffects.Checked = false;
            chkWhoCanEquip.Checked = true;
            chkMonsterZones.Checked = true;
            chkMonsterPatterns.Checked = true;
            chkSpellLearning.Checked = true;
            chkSpellStrengths.Checked = true;
            chkHeroStats.Checked = true;
            chkHeroStores.Checked = true;
            chkTreasures.Checked = true;
            chkXPRandomize.Checked = false;
            chkGPRandomize.Checked = false;

            radSlightIntensity.Checked = false;
            radModerateIntensity.Checked = false;
            radHeavyIntensity.Checked = true;
            radInsaneIntensity.Checked = false;

            chkChangeStatsToRemix.Checked = true;
            cboEncounterRate.SelectedIndex = 6;
            cboGPReq.SelectedIndex = 3;
            cboXPReq.SelectedIndex = 3;
        }

        private void btnCopyChecksum_Click(object sender, EventArgs e)
        {
            Clipboard.SetText(lblNewChecksum.Text);
        }
    }
}
