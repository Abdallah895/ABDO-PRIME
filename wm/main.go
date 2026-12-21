package main
import (
"fmt"
"context"
"os"
"time"
"go.mau.fi/whatsmeow"
"go.mau.fi/whatsmeow/store/sqlstore"
waLog "go.mau.fi/whatsmeow/util/log"
_ "modernc.org/sqlite"
)
func main(){
ctx:=context.Background()
dbLog:=waLog.Stdout("DB","INFO",true)
container,err:=sqlstore.New(ctx,"sqlite","file:wm.db?_pragma=foreign_keys(1)",dbLog)
if err!=nil{panic(err)}
device,err:=container.GetFirstDevice(ctx)
if err!=nil{panic(err)}
cli:=whatsmeow.NewClient(device, waLog.Stdout("Client","INFO",true))
qrChan,_:=cli.GetQRChannel(ctx)
err=cli.Connect()
if err!=nil{panic(err)}
if cli.IsLoggedIn(){
fmt.Println("مربوط اصلا ✅")
os.Exit(0)
}
// استنى أول QR عشان الجلسة تجهز
select{
case evt:=<-qrChan:
fmt.Println("الجلسة جهزت:",evt.Event)
case <-time.After(15*time.Second):
fmt.Println("مفيش QR، هكمل برضه...")
}
code,err:=cli.PairPhone(ctx, "201557364723", true, "", "ABDO PRIME")
if err!=nil{panic(err)}
fmt.Println("CODE:",code)
fmt.Println("ادخل الكود ده في واتساب الأعمال بسرعة")
select{}
}
