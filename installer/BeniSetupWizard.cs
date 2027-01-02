using System;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.Reflection;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Beni Web Builder Setup")]
[assembly: AssemblyDescription("Beni Web Builder InstallShield Setup Wizard — Dedicated to Akere Beni Akwen")]
[assembly: AssemblyCompany("Create For More")]
[assembly: AssemblyProduct("Beni Web Builder")]
[assembly: AssemblyCopyright("Copyright (c) 2027 Create For More — Created by Kenah Pascal")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

namespace BeniSetup
{
    public class SetupWizardForm : Form
    {
        private int currentStep = 0;
        private readonly Color BrandDark = Color.FromArgb(15, 15, 16);
        private readonly Color BrandOrange = Color.FromArgb(234, 88, 12);
        private readonly Color BrandOrangeLight = Color.FromArgb(251, 146, 60);
        private readonly Color BrandSurface = Color.FromArgb(250, 250, 250);

        private Panel sidebarPanel;
        private Panel contentPanel;
        private Panel footerPanel;
        private Button btnBack;
        private Button btnNext;
        private Button btnCancel;
        private Label lblFooterBrand;

        // Step panels
        private Panel stepWelcome;
        private Panel stepAbout;
        private Panel stepOptions;
        private Panel stepInstall;
        private Panel stepFinish;

        // Controls
        private CheckBox chkAccept;
        private TextBox txtInstallDir;
        private CheckBox chkDesktopShortcut;
        private CheckBox chkStartMenu;
        private CheckBox chkAddRemove;
        private ProgressBar progressBar;
        private Label lblInstallStatus;
        private TextBox txtInstallLog;
        private CheckBox chkLaunchAfter;

        private Image logoImage;
        private string installedExePath = "";

        public SetupWizardForm()
        {
            Text = "Beni Web Builder Setup — Create For More";
            Size = new Size(680, 480);
            FormBorderStyle = FormBorderStyle.FixedDialog;
            MaximizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            BackColor = Color.White;
            Font = new Font("Segoe UI", 9.5f, FontStyle.Regular);

            LoadEmbeddedAssets();
            BuildLayout();
            ShowStep(0);
        }

        private void LoadEmbeddedAssets()
        {
            Assembly asm = Assembly.GetExecutingAssembly();
            try
            {
                using (Stream icoStream = asm.GetManifestResourceStream("beni.ico"))
                {
                    if (icoStream != null) Icon = new Icon(icoStream);
                }
            }
            catch { }

            try
            {
                Stream pngStream = asm.GetManifestResourceStream("beni-logo.png");
                if (pngStream != null) logoImage = Image.FromStream(pngStream);
            }
            catch { }
        }

        private void BuildLayout()
        {
            // Left InstallShield-style Branded Sidebar
            sidebarPanel = new Panel
            {
                Dock = DockStyle.Left,
                Width = 200,
                BackColor = BrandDark
            };
            sidebarPanel.Paint += (s, e) =>
            {
                using (LinearGradientBrush lgb = new LinearGradientBrush(
                    sidebarPanel.ClientRectangle,
                    Color.FromArgb(15, 15, 16),
                    Color.FromArgb(45, 20, 8),
                    135f))
                {
                    e.Graphics.FillRectangle(lgb, sidebarPanel.ClientRectangle);
                }
                using (Pen p = new Pen(BrandOrange, 3))
                {
                    e.Graphics.DrawLine(p, sidebarPanel.Width - 2, 0, sidebarPanel.Width - 2, sidebarPanel.Height);
                }
            };

            PictureBox picLogo = new PictureBox
            {
                Size = new Size(92, 92),
                Location = new Point(54, 34),
                SizeMode = PictureBoxSizeMode.Zoom,
                BackColor = Color.Transparent,
                Image = logoImage
            };
            sidebarPanel.Controls.Add(picLogo);

            Label lblSideTitle = new Label
            {
                Text = "Beni Web\nBuilder",
                ForeColor = Color.White,
                Font = new Font("Segoe UI", 16f, FontStyle.Bold),
                TextAlign = ContentAlignment.MiddleCenter,
                Location = new Point(12, 138),
                Size = new Size(176, 58),
                BackColor = Color.Transparent
            };
            sidebarPanel.Controls.Add(lblSideTitle);

            Label lblSideSub = new Label
            {
                Text = "Version 1.0.0\nFree Forever Edition",
                ForeColor = BrandOrangeLight,
                Font = new Font("Segoe UI", 8.5f, FontStyle.Regular),
                TextAlign = ContentAlignment.MiddleCenter,
                Location = new Point(12, 202),
                Size = new Size(176, 36),
                BackColor = Color.Transparent
            };
            sidebarPanel.Controls.Add(lblSideSub);

            Label lblSideDed = new Label
            {
                Text = "Dedicated with love to\nAkere Beni Akwen\n\nCreated by Kenah Pascal\nOwned by Create For More",
                ForeColor = Color.FromArgb(190, 190, 195),
                Font = new Font("Segoe UI", 8f, FontStyle.Regular),
                TextAlign = ContentAlignment.MiddleCenter,
                Location = new Point(12, 290),
                Size = new Size(176, 86),
                BackColor = Color.Transparent
            };
            sidebarPanel.Controls.Add(lblSideDed);

            // Bottom Footer Bar
            footerPanel = new Panel
            {
                Dock = DockStyle.Bottom,
                Height = 58,
                BackColor = Color.FromArgb(244, 244, 245)
            };
            footerPanel.Paint += (s, e) =>
            {
                using (Pen p = new Pen(Color.FromArgb(228, 228, 231), 1))
                {
                    e.Graphics.DrawLine(p, 0, 0, footerPanel.Width, 0);
                }
            };

            lblFooterBrand = new Label
            {
                Text = "Create For More · InstallShield Setup",
                ForeColor = Color.FromArgb(113, 113, 122),
                Font = new Font("Segoe UI", 8.5f),
                Location = new Point(16, 20),
                AutoSize = true
            };
            footerPanel.Controls.Add(lblFooterBrand);

            btnCancel = new Button
            {
                Text = "Cancel",
                Size = new Size(86, 30),
                Location = new Point(568, 14),
                FlatStyle = FlatStyle.System
            };
            btnCancel.Click += (s, e) =>
            {
                if (currentStep == 4 || MessageBox.Show("Are you sure you want to cancel Beni Web Builder Setup?", "Exit Setup", MessageBoxButtons.YesNo, MessageBoxIcon.Question) == DialogResult.Yes)
                {
                    Close();
                }
            };
            footerPanel.Controls.Add(btnCancel);

            btnNext = new Button
            {
                Text = "Next >",
                Size = new Size(94, 30),
                Location = new Point(466, 14),
                BackColor = BrandOrange,
                ForeColor = Color.White,
                FlatStyle = FlatStyle.Flat,
                Font = new Font("Segoe UI", 9.5f, FontStyle.Bold)
            };
            btnNext.FlatAppearance.BorderSize = 0;
            btnNext.Click += OnNextClicked;
            footerPanel.Controls.Add(btnNext);

            btnBack = new Button
            {
                Text = "< Back",
                Size = new Size(86, 30),
                Location = new Point(372, 14),
                FlatStyle = FlatStyle.System
            };
            btnBack.Click += (s, e) => { if (currentStep > 0 && currentStep < 3) ShowStep(currentStep - 1); };
            footerPanel.Controls.Add(btnBack);

            // Right Content Area
            contentPanel = new Panel
            {
                Dock = DockStyle.Fill,
                BackColor = Color.White,
                Padding = new Padding(26, 22, 26, 16)
            };

            BuildStepWelcome();
            BuildStepAbout();
            BuildStepOptions();
            BuildStepInstall();
            BuildStepFinish();

            Controls.Add(contentPanel);
            Controls.Add(sidebarPanel);
            Controls.Add(footerPanel);
        }

        private Panel CreateStepPanel()
        {
            return new Panel
            {
                Dock = DockStyle.Fill,
                BackColor = Color.White,
                Visible = false
            };
        }

        private void BuildStepWelcome()
        {
            stepWelcome = CreateStepPanel();

            Label lblHeading = new Label
            {
                Text = "Welcome to the Beni Web Builder\nSetup Wizard",
                Font = new Font("Segoe UI", 16.5f, FontStyle.Bold),
                ForeColor = BrandDark,
                Location = new Point(0, 8),
                Size = new Size(420, 62)
            };
            stepWelcome.Controls.Add(lblHeading);

            Label lblDesc = new Label
            {
                Text = "This wizard will install Beni Web Builder v1.0.0 on your PC.\n\n" +
                       "Beni Web Builder is a modern visual website builder featuring 38+ customizable templates, " +
                       "E-Commerce Shop blocks, live block previews, SEO Pro tools, Asset Vault, and full ZIP export.\n\n" +
                       "Owned by Create For More · Created by Kenah Pascal\n" +
                       "100% Free Forever — Dedicated to Akere Beni Akwen.",
                Font = new Font("Segoe UI", 9.5f),
                ForeColor = Color.FromArgb(63, 63, 70),
                Location = new Point(0, 82),
                Size = new Size(420, 195)
            };
            stepWelcome.Controls.Add(lblDesc);

            Label lblNote = new Label
            {
                Text = "Click Next to read the About & Dedication notice and continue.",
                Font = new Font("Segoe UI", 9f, FontStyle.Italic),
                ForeColor = BrandOrange,
                Location = new Point(0, 310),
                Size = new Size(420, 24)
            };
            stepWelcome.Controls.Add(lblNote);

            contentPanel.Controls.Add(stepWelcome);
        }

        private void BuildStepAbout()
        {
            stepAbout = CreateStepPanel();

            Label lblHeading = new Label
            {
                Text = "About & Loving Dedication",
                Font = new Font("Segoe UI", 14.5f, FontStyle.Bold),
                ForeColor = BrandDark,
                Location = new Point(0, 4),
                Size = new Size(420, 32)
            };
            stepAbout.Controls.Add(lblHeading);

            TextBox txtDedication = new TextBox
            {
                Multiline = true,
                ReadOnly = true,
                ScrollBars = ScrollBars.Vertical,
                BackColor = BrandSurface,
                ForeColor = Color.FromArgb(39, 39, 42),
                Font = new Font("Segoe UI", 9.2f),
                Location = new Point(0, 44),
                Size = new Size(420, 224),
                Text =
                    "BENI WEB BUILDER — FREE FOREVER EDITION\r\n" +
                    "==================================================\r\n\r\n" +
                    "A FREE DEDICATION TO MY WIFE, AKERE BENI AKWEN\r\n\r\n" +
                    "This application is freely dedicated with all my love to my wife,\r\n" +
                    "Akere Beni Akwen, who is the true inspiration behind Beni Web Builder.\r\n\r\n" +
                    "Creator / Author : Kenah Pascal\r\n" +
                    "Owner / Publisher: Create For More\r\n" +
                    "Inspiration      : Akere Beni Akwen\r\n" +
                    "License          : 100% Free Forever for Personal & Commercial Use\r\n\r\n" +
                    "You are free to install, use, create websites, and export your projects\r\n" +
                    "at no cost. Built to help everyone create more."
            };
            stepAbout.Controls.Add(txtDedication);

            chkAccept = new CheckBox
            {
                Text = "I acknowledge the Free Forever License (Create For More)",
                Checked = true,
                Font = new Font("Segoe UI", 9.2f, FontStyle.Bold),
                ForeColor = BrandDark,
                Location = new Point(0, 284),
                Size = new Size(420, 26)
            };
            chkAccept.CheckedChanged += (s, e) => { if (currentStep == 1) btnNext.Enabled = chkAccept.Checked; };
            stepAbout.Controls.Add(chkAccept);

            contentPanel.Controls.Add(stepAbout);
        }

        private void BuildStepOptions()
        {
            stepOptions = CreateStepPanel();

            Label lblHeading = new Label
            {
                Text = "Choose Install Location & Shortcuts",
                Font = new Font("Segoe UI", 14.5f, FontStyle.Bold),
                ForeColor = BrandDark,
                Location = new Point(0, 4),
                Size = new Size(420, 32)
            };
            stepOptions.Controls.Add(lblHeading);

            Label lblDir = new Label
            {
                Text = "Destination Folder:",
                Font = new Font("Segoe UI", 9.5f, FontStyle.Bold),
                Location = new Point(0, 52),
                AutoSize = true
            };
            stepOptions.Controls.Add(lblDir);

            string defaultDir = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "CreateForMore",
                "BeniWebBuilder");

            txtInstallDir = new TextBox
            {
                Text = defaultDir,
                Location = new Point(0, 78),
                Size = new Size(332, 26)
            };
            stepOptions.Controls.Add(txtInstallDir);

            Button btnBrowse = new Button
            {
                Text = "Browse...",
                Location = new Point(340, 76),
                Size = new Size(80, 28),
                FlatStyle = FlatStyle.System
            };
            btnBrowse.Click += (s, e) =>
            {
                using (FolderBrowserDialog fbd = new FolderBrowserDialog())
                {
                    fbd.Description = "Select folder to install Beni Web Builder";
                    fbd.SelectedPath = txtInstallDir.Text;
                    if (fbd.ShowDialog() == DialogResult.OK)
                    {
                        txtInstallDir.Text = Path.Combine(fbd.SelectedPath, "BeniWebBuilder");
                    }
                }
            };
            stepOptions.Controls.Add(btnBrowse);

            chkDesktopShortcut = new CheckBox
            {
                Text = "Create a Desktop shortcut (with Beni Web Builder icon)",
                Checked = true,
                Location = new Point(0, 134),
                Size = new Size(420, 24)
            };
            stepOptions.Controls.Add(chkDesktopShortcut);

            chkStartMenu = new CheckBox
            {
                Text = "Create Start Menu folder (Create For More \\ Beni Web Builder)",
                Checked = true,
                Location = new Point(0, 166),
                Size = new Size(420, 24)
            };
            stepOptions.Controls.Add(chkStartMenu);

            chkAddRemove = new CheckBox
            {
                Text = "Register in Windows Apps & Features (with Uninstaller)",
                Checked = true,
                Location = new Point(0, 198),
                Size = new Size(420, 24)
            };
            stepOptions.Controls.Add(chkAddRemove);

            Label lblReady = new Label
            {
                Text = "Click Install to begin installing Beni Web Builder on your PC.",
                ForeColor = BrandOrange,
                Font = new Font("Segoe UI", 9.2f, FontStyle.Bold),
                Location = new Point(0, 280),
                Size = new Size(420, 24)
            };
            stepOptions.Controls.Add(lblReady);

            contentPanel.Controls.Add(stepOptions);
        }

        private void BuildStepInstall()
        {
            stepInstall = CreateStepPanel();

            Label lblHeading = new Label
            {
                Text = "Installing Beni Web Builder...",
                Font = new Font("Segoe UI", 14.5f, FontStyle.Bold),
                ForeColor = BrandDark,
                Location = new Point(0, 4),
                Size = new Size(420, 32)
            };
            stepInstall.Controls.Add(lblHeading);

            lblInstallStatus = new Label
            {
                Text = "Preparing installation...",
                ForeColor = Color.FromArgb(82, 82, 91),
                Location = new Point(0, 48),
                Size = new Size(420, 22)
            };
            stepInstall.Controls.Add(lblInstallStatus);

            progressBar = new ProgressBar
            {
                Location = new Point(0, 76),
                Size = new Size(420, 22),
                Minimum = 0,
                Maximum = 100
            };
            stepInstall.Controls.Add(progressBar);

            txtInstallLog = new TextBox
            {
                Multiline = true,
                ReadOnly = true,
                ScrollBars = ScrollBars.Vertical,
                BackColor = BrandSurface,
                Font = new Font("Consolas", 8.5f),
                Location = new Point(0, 114),
                Size = new Size(420, 210)
            };
            stepInstall.Controls.Add(txtInstallLog);

            contentPanel.Controls.Add(stepInstall);
        }

        private void BuildStepFinish()
        {
            stepFinish = CreateStepPanel();

            Label lblHeading = new Label
            {
                Text = "Installation Complete!",
                Font = new Font("Segoe UI", 16.5f, FontStyle.Bold),
                ForeColor = BrandOrange,
                Location = new Point(0, 12),
                Size = new Size(420, 38)
            };
            stepFinish.Controls.Add(lblHeading);

            Label lblDesc = new Label
            {
                Text = "Beni Web Builder has been successfully installed on your PC.\n\n" +
                       "Thank you for using Beni Web Builder — owned by Create For More,\n" +
                       "created by Kenah Pascal, and dedicated freely with love to\n" +
                       "Akere Beni Akwen.",
                Font = new Font("Segoe UI", 9.8f),
                ForeColor = Color.FromArgb(63, 63, 70),
                Location = new Point(0, 66),
                Size = new Size(420, 130)
            };
            stepFinish.Controls.Add(lblDesc);

            chkLaunchAfter = new CheckBox
            {
                Text = "Launch Beni Web Builder now",
                Checked = true,
                Font = new Font("Segoe UI", 10f, FontStyle.Bold),
                ForeColor = BrandDark,
                Location = new Point(0, 216),
                Size = new Size(340, 26)
            };
            stepFinish.Controls.Add(chkLaunchAfter);

            contentPanel.Controls.Add(stepFinish);
        }

        private void ShowStep(int step)
        {
            currentStep = step;
            stepWelcome.Visible = step == 0;
            stepAbout.Visible = step == 1;
            stepOptions.Visible = step == 2;
            stepInstall.Visible = step == 3;
            stepFinish.Visible = step == 4;

            btnBack.Enabled = step > 0 && step < 3;
            btnCancel.Enabled = step != 3;

            if (step == 0)
            {
                btnNext.Text = "Next >";
                btnNext.Enabled = true;
            }
            else if (step == 1)
            {
                btnNext.Text = "Next >";
                btnNext.Enabled = chkAccept.Checked;
            }
            else if (step == 2)
            {
                btnNext.Text = "Install";
                btnNext.Enabled = true;
            }
            else if (step == 3)
            {
                btnNext.Text = "Installing...";
                btnNext.Enabled = false;
            }
            else if (step == 4)
            {
                btnNext.Text = "Finish";
                btnNext.Enabled = true;
                btnCancel.Visible = false;
                btnBack.Visible = false;
            }
        }

        private async void OnNextClicked(object sender, EventArgs e)
        {
            if (currentStep == 0)
            {
                ShowStep(1);
            }
            else if (currentStep == 1)
            {
                ShowStep(2);
            }
            else if (currentStep == 2)
            {
                ShowStep(3);
                await RunInstallationAsync();
            }
            else if (currentStep == 4)
            {
                if (chkLaunchAfter.Checked && File.Exists(installedExePath))
                {
                    try { Process.Start(installedExePath); } catch { }
                }
                Close();
            }
        }

        private void LogStep(string msg, int pct)
        {
            lblInstallStatus.Text = msg;
            progressBar.Value = Math.Min(100, Math.Max(0, pct));
            txtInstallLog.AppendText("[" + pct + "%] " + msg + Environment.NewLine);
        }

        private void ExtractResource(string resourceName, string targetPath)
        {
            Assembly asm = Assembly.GetExecutingAssembly();
            using (Stream s = asm.GetManifestResourceStream(resourceName))
            {
                if (s == null) throw new Exception("Missing embedded asset: " + resourceName);
                using (FileStream fs = File.Create(targetPath))
                {
                    s.CopyTo(fs);
                }
            }
        }

        private void CreateShortcut(string shortcutPath, string targetPath, string iconPath, string description)
        {
            Type shellType = Type.GetTypeFromProgID("WScript.Shell");
            dynamic shell = Activator.CreateInstance(shellType);
            dynamic shortcut = shell.CreateShortcut(shortcutPath);
            shortcut.TargetPath = targetPath;
            shortcut.WorkingDirectory = Path.GetDirectoryName(targetPath);
            shortcut.IconLocation = iconPath + ",0";
            shortcut.Description = description;
            shortcut.Save();
        }

        private async Task RunInstallationAsync()
        {
            try
            {
                string installDir = txtInstallDir.Text.Trim();
                LogStep("Creating installation folder: " + installDir, 15);
                Directory.CreateDirectory(installDir);
                await Task.Delay(250);

                installedExePath = Path.Combine(installDir, "BeniWebBuilder.exe");
                string icoPath = Path.Combine(installDir, "beni.ico");
                string aboutPath = Path.Combine(installDir, "ABOUT-DEDICATION.txt");
                string uninstallBat = Path.Combine(installDir, "Uninstall-BeniWebBuilder.bat");

                LogStep("Installing BeniWebBuilder.exe...", 35);
                ExtractResource("BeniWebBuilder.exe", installedExePath);
                await Task.Delay(250);

                LogStep("Installing Beni Web Builder icon & branding...", 52);
                ExtractResource("beni.ico", icoPath);
                File.WriteAllText(aboutPath,
                    "BENI WEB BUILDER v1.0.0\r\n" +
                    "Free Dedication to Akere Beni Akwen\r\n" +
                    "Created by: Kenah Pascal\r\n" +
                    "Owned by  : Create For More\r\n" +
                    "License   : 100% Free Forever\r\n" +
                    "Web App   : https://kenweb-studio.vercel.app\r\n");
                await Task.Delay(200);

                LogStep("Creating Uninstaller script...", 65);
                File.WriteAllText(uninstallBat,
                    "@echo off\r\n" +
                    "echo Uninstalling Beni Web Builder...\r\n" +
                    "del /f /q \"%USERPROFILE%\\Desktop\\Beni Web Builder.lnk\" 2>nul\r\n" +
                    "rmdir /s /q \"%APPDATA%\\Microsoft\\Windows\\Start Menu\\Programs\\Create For More\" 2>nul\r\n" +
                    "reg delete \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\BeniWebBuilder\" /f 2>nul\r\n" +
                    "echo Beni Web Builder has been uninstalled.\r\n" +
                    "pause\r\n");
                await Task.Delay(200);

                if (chkDesktopShortcut.Checked)
                {
                    LogStep("Creating Desktop shortcut...", 78);
                    string desktop = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
                    CreateShortcut(
                        Path.Combine(desktop, "Beni Web Builder.lnk"),
                        installedExePath,
                        icoPath,
                        "Beni Web Builder — Create For More (Dedicated to Akere Beni Akwen)");
                    await Task.Delay(200);
                }

                if (chkStartMenu.Checked)
                {
                    LogStep("Creating Start Menu shortcuts...", 88);
                    string startDir = Path.Combine(
                        Environment.GetFolderPath(Environment.SpecialFolder.Programs),
                        "Create For More");
                    Directory.CreateDirectory(startDir);
                    CreateShortcut(
                        Path.Combine(startDir, "Beni Web Builder.lnk"),
                        installedExePath,
                        icoPath,
                        "Launch Beni Web Builder");
                    CreateShortcut(
                        Path.Combine(startDir, "Uninstall Beni Web Builder.lnk"),
                        uninstallBat,
                        icoPath,
                        "Uninstall Beni Web Builder");
                    await Task.Delay(200);
                }

                if (chkAddRemove.Checked)
                {
                    LogStep("Registering in Windows Apps & Features...", 95);
                    using (RegistryKey key = Registry.CurrentUser.CreateSubKey(@"Software\Microsoft\Windows\CurrentVersion\Uninstall\BeniWebBuilder"))
                    {
                        if (key != null)
                        {
                            key.SetValue("DisplayName", "Beni Web Builder");
                            key.SetValue("DisplayVersion", "1.0.0");
                            key.SetValue("Publisher", "Create For More (Kenah Pascal)");
                            key.SetValue("DisplayIcon", icoPath);
                            key.SetValue("InstallLocation", installDir);
                            key.SetValue("UninstallString", "\"" + uninstallBat + "\"");
                            key.SetValue("Comments", "Free dedication to Akere Beni Akwen");
                            key.SetValue("NoModify", 1, RegistryValueKind.DWord);
                            key.SetValue("NoRepair", 1, RegistryValueKind.DWord);
                        }
                    }
                    await Task.Delay(200);
                }

                LogStep("Installation completed successfully!", 100);
                await Task.Delay(350);
                ShowStep(4);
            }
            catch (Exception ex)
            {
                MessageBox.Show("Installation failed: " + ex.Message, "Setup Error", MessageBoxButtons.OK, MessageBoxIcon.Error);
                ShowStep(2);
            }
        }

        [STAThread]
        public static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new SetupWizardForm());
        }
    }
}
