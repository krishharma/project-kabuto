/* BRAXTON KABUTO — ADAPTABLE DECORATIVE SET v4
   All dimensions in mm. Decorative only. No rigid impact-resisting shell.
   Designed to attach by textile ties to a separate manually fitted cloth hood.
   Not certified protection. Do not strike with parts attached.
   Change `part` to export a named part. Model is original and editable.
*/
$fn=80;
part="crown_tile";
module hole(x,y,r=2){translate([x,y,-1])cylinder(r=r,h=9);}
module rr(w,h,r){offset(r=r) square([w-2*r,h-2*r],center=true);}
module tile(){difference(){linear_extrude(height=2.4)rr(35,44,5); for(x=[-11,11],y=[-14,14])hole(x,y);}}
module ridge(){difference(){linear_extrude(height=2.4)rr(19,88,6); for(y=[-32,0,32])hole(0,y);}}
module crescent(){difference(){linear_extrude(height=3.6)union(){difference(){circle(r=48);translate([0,16])circle(r=40);}translate([-13,-43])square([26,22]);} for(x=[-8,8])hole(x,-34,2);}}
module emblem(){difference(){union(){cylinder(d=48,h=3);translate([0,0,3])linear_extrude(height=1.3) text("B",size=27,font="Liberation Sans:style=Bold",halign="center",valign="center");}for(x=[-18,18])hole(x,0,2);}}
module flare(){difference(){linear_extrude(height=2.6)polygon([[-40,18],[-35,0],[-18,-22],[0,-10],[18,-22],[35,0],[40,18],[20,10],[0,12],[-20,10]]);for(x=[-24,24])hole(x,4,2);}}
module lame(){difference(){linear_extrude(height=2.4)offset(r=3)polygon([[-40,14],[40,14],[43,-14],[26,-19],[-26,-19],[-43,-14]]);for(x=[-29,29])hole(x,7,2);}}
if(part=="crown_tile") tile();
else if(part=="crown_ridge") ridge();
else if(part=="crescent")crescent();
else if(part=="emblem")emblem();
else if(part=="side_flare")flare();
else if(part=="neck_lame")lame();
