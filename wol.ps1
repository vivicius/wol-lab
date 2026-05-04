param(
[string[]]$Selecionados
)

$linhas = Get-Content "macs.txt"

foreach ($linha in $linhas) {

 if ($linha -match '#(PC\d+)') {

  $id = $matches[1]

  if (!$Selecionados -or $Selecionados -contains $id) {

   $mac = ($linha -split '#')[0].Trim()

   if ($mac -ne "") {

    $macBytes = ($mac -split '[:-]' | ForEach-Object {[byte]("0x$_")})
    $packet = (,[byte]0xFF * 6) + ($macBytes * 16)

    $udp = New-Object System.Net.Sockets.UdpClient
    $udp.Connect("255.255.255.255",9)
    $udp.Send($packet,$packet.Length)
    $udp.Close()

    Write-Host "$id enviado"
   }
  }
 }
}