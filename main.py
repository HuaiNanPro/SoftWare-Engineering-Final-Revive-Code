from ui import App

if __name__ == "__main__":
    # 实例化应用对象
    app = App()
    
    # 进入主事件循环 (这也是让窗口保持显示的原因)
    app.mainloop()