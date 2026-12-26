using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal static class Rift {
    internal static readonly string BasePath = AppDomain.CurrentDomain.BaseDirectory;
    internal static readonly string RuntimePath = Path.Combine(BasePath, "windows","runtime");
    [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr context);
    [STAThread]
    static void Main() {
        AppDomain.CurrentDomain.AssemblyResolve += (sender,e) => {
            string name = new AssemblyName(e.Name).Name;
            if(name!="Microsoft.Web.WebView2.Core" && name!="Microsoft.Web.WebView2.WinForms") return null;
            return Assembly.LoadFrom(Path.Combine(RuntimePath, name+".dll"));
        };
        try {
            try { SetProcessDpiAwarenessContext(new IntPtr(-4)); } catch(EntryPointNotFoundException) {}
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new GameForm());
        } catch(Exception) {MessageBox.Show("请检查游戏目录下的 windows/runtime 组件。","裂空突袭");}
    }
}
internal sealed class GameForm : Form {
    readonly WebView2 game;
    FormWindowState lastState;
    Rectangle lastBounds;
    readonly string gameFile=Path.Combine(Rift.BasePath,"裂空突袭.html");
    const string Title="裂空突袭  |  Windows 版";
    public GameForm() {
        Text=Title+"  ·  启动中";
        StartPosition=FormStartPosition.CenterScreen;
        BackColor=Color.FromArgb(8,15,24);
        MinimumSize=new Size(800,540);
        ClientSize=new Size(1280,720);
        WindowState=FormWindowState.Maximized;
        CoreWebView2Environment.SetLoaderDllFolderPath(Rift.RuntimePath);
        game=new WebView2 { Dock=DockStyle.Fill, DefaultBackgroundColor=BackColor, AllowExternalDrop=false };
        Controls.Add(game);
    }
    protected override async void OnShown(EventArgs e) {
        base.OnShown(e);
        try {
            if(!File.Exists(gameFile)) throw new FileNotFoundException("找不到游戏文件，请保留游戏目录中的 HTML 文件。");
            string profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"RiftAssault","Profile");
            var env = await CoreWebView2Environment.CreateAsync(null,profile);
            if(IsDisposed)return;
            await game.EnsureCoreWebView2Async(env);
            if(IsDisposed)return;
            var engine=game.CoreWebView2;
            engine.Settings.AreDefaultContextMenusEnabled=false;
            engine.Settings.AreDevToolsEnabled=false;
            engine.Settings.IsStatusBarEnabled=false;
            engine.Settings.IsZoomControlEnabled=false;
            engine.Settings.AreBrowserAcceleratorKeysEnabled=false;
            engine.Settings.IsSwipeNavigationEnabled=false;
            engine.NewWindowRequested += (s,a)=>a.Handled=true;
            engine.NavigationStarting += (s,a)=>{
                Uri dest;
                if(!Uri.TryCreate(a.Uri,UriKind.Absolute,out dest)||!dest.IsFile||!string.Equals(dest.LocalPath,gameFile,StringComparison.OrdinalIgnoreCase))a.Cancel=true;
            };
            engine.NavigationCompleted += (s,a)=>{
                Text=a.IsSuccess ? Title : Title+"  ·  加载失败 "+a.WebErrorStatus.ToString();
            };
            engine.ContainsFullScreenElementChanged += (s,a)=>{
                if(engine.ContainsFullScreenElement) {
                    lastState=WindowState;
                    lastBounds=WindowState==FormWindowState.Normal ? Bounds : RestoreBounds;
                    var display=Screen.FromControl(this);
                    WindowState=FormWindowState.Normal;
                    FormBorderStyle=FormBorderStyle.None;
                    Bounds=display.Bounds;
                } else {
                    FormBorderStyle=FormBorderStyle.Sizable;
                    Bounds=lastBounds;
                    WindowState=lastState;
                }
            };
            engine.Navigate(new Uri(gameFile).AbsoluteUri);
        } catch(Exception) {
            if(!IsDisposed){
                Text=Title+"  ·  启动失败";
                MessageBox.Show(this,File.Exists(gameFile) ? "请检查 WebView2 运行环境及存档权限。" : "请将裂空突袭.html 和启动程序放在同一目录。",Title);
            }
        }
    }
}
