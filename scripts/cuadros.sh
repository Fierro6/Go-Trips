#!/bin/bash
# Uso: bash scripts/cuadros.sh "10,20,30" [columnas]  -> arma una hoja con esos cuadros
D=tmp-cuadros; rm -rf $D; 
npx remotion render ExpediaAppTurismo $D --frames=$1 --image-format=jpeg --muted --log=error || exit 1
ls $D/*.jpeg | sed "s|.*/|file '|;s|$|'|" > $D/l.txt
ffmpeg -v error -y -f concat -i $D/l.txt -vf "scale=${3:-960}:-1,tile=${2:-2}x10:padding=6" -frames:v 1 $D/hoja.png
ffmpeg -v error -y -i $D/hoja.png -vf "crop=iw:$(( ( ($(ls $D/*.jpeg|wc -l)+${2:-2}-1)/${2:-2} ) * (${3:-960}*9/16+6) )):0:0" $D/hoja.jpg
