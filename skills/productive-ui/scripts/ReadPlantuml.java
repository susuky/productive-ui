import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import java.io.*;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.transform.*;
import javax.xml.transform.dom.DOMSource;
import javax.xml.transform.stream.StreamResult;
import org.w3c.dom.*;
import net.sourceforge.plantuml.*;
import net.sourceforge.plantuml.core.Diagram;
import net.sourceforge.plantuml.abel.*;
import net.sourceforge.plantuml.abel.Entity;
import net.sourceforge.plantuml.klimt.creole.Display;
import net.sourceforge.plantuml.error.PSystemError;
import net.sourceforge.plantuml.version.Version;
import net.atmp.CucaDiagram;
import net.sourceforge.plantuml.sequencediagram.*;

/** Native PlantUML model projection. Run with Java source-file mode and the official jar. */
class ReadPlantuml {
  static Document doc;
  static Element child(Element parent,String tag){Element e=doc.createElement(tag);parent.appendChild(e);return e;}
  static void attr(Element e,String key,Object value){if(value!=null)e.setAttribute(key,value.toString());}
  static void text(Element e,String tag,String value){if(value!=null)child(e,tag).appendChild(doc.createTextNode(value));}
  static void lines(Element e,String tag,Iterable<? extends CharSequence> values){
    Element list=child(e,tag);if(values!=null)for(CharSequence line:values)text(list,"line",line.toString());
  }
  static String id(Entity e){return e==null||e.isRoot()?null:e.getQuark().getQualifiedName();}
  static void entity(Element parent,Entity e){
    Element n=child(parent,e.isGroup()?"group":"node");
    attr(n,"id",id(e));attr(n,"alias",e.getName());attr(n,"uid",e.getUid());
    attr(n,"parent_id",id(e.getParentContainer()));
    attr(n,"type",e.isGroup()?e.getGroupType():e.getLeafType());
    attr(n,"visible",!e.isHidden()&&!e.isRemoved());
    if(e.getLocation()!=null)attr(n,"source_line",e.getLocation().getPosition()+1);
    if(!Display.isNull(e.getDisplay()))lines(n,"label",e.getDisplay());
    if(e.getBodier()!=null)lines(n,"body",e.getBodier().getRawBody());
    if(e.getStereotype()!=null)text(n,"stereotype",e.getStereotype().toString());
  }
  static void sequenceNote(Element item,Note note){
    attr(item,"participant",note.getParticipant()==null?null:note.getParticipant().getCode());
    attr(item,"participant2",note.getParticipant2()==null?null:note.getParticipant2().getCode());
    attr(item,"position",note.getPosition());attr(item,"note_style",note.getNoteStyle());lines(item,"label",note.getDisplay());
  }
  public static void main(String[] args)throws Exception{
    if(args.length!=3)throw new IllegalArgumentException("source.puml model.xml render-directory");
    String source=Files.readString(Path.of(args[0]),StandardCharsets.UTF_8);
    Path output=Path.of(args[1]),renderDir=Path.of(args[2]);Files.createDirectories(renderDir);
    doc=DocumentBuilderFactory.newInstance().newDocumentBuilder().newDocument();
    Element root=doc.createElement("plantuml");doc.appendChild(root);attr(root,"version",Version.versionString());
    SourceStringReader reader=new SourceStringReader(source);
    int index=0,failed=0;
    for(BlockUml block:reader.getBlocks()){
      Diagram diagram=block.getDiagram();Element page=child(root,"page");
      attr(page,"index",index);attr(page,"model",diagram.getClass().getName());attr(page,"description",diagram.getDescription().getDescription());
      if(diagram instanceof PSystemError error){
        attr(page,"status","error");text(page,"diagnostic",error.getWarningOrError());
        for(ErrorUml detail:error.getErrorsUml()){
          Element problem=child(page,"error");attr(problem,"source_line",detail.getPosition()+1);
          text(problem,"message",detail.getError());if(detail.getLine()!=null)text(problem,"source_line_text",detail.getLine().getString());
        }
        failed=2;
      }else if(diagram instanceof CucaDiagram graph){
        attr(page,"status","complete");
        for(Entity group:graph.groups())entity(page,group);
        for(Entity node:graph.leafs())entity(page,node);
        for(Link link:graph.getLinks()){
          Element edge=child(page,"edge");attr(edge,"id",link.getUid());attr(edge,"id_origin","native-model");
          attr(edge,"source",id(link.getEntity1()));attr(edge,"target",id(link.getEntity2()));
          attr(edge,"source_port",link.getPortName1());attr(edge,"target_port",link.getPortName2());
          attr(edge,"source_quantifier",link.getQuantifier1());attr(edge,"target_quantifier",link.getQuantifier2());
          attr(edge,"source_role",link.getRole1());attr(edge,"target_role",link.getRole2());
          attr(edge,"decor1",link.getType().getDecor1());attr(edge,"decor2",link.getType().getDecor2());
          attr(edge,"link_type",link.getType().getLinkTypeName());attr(edge,"inverted",link.isInverted());
          attr(edge,"visible",!link.isHidden()&&!link.isInvis()&&!link.isRemoved());
          if(link.getLocation()!=null)attr(edge,"source_line",link.getLocation().getPosition()+1);
          text(edge,"native_code_line",link.getCodeLine());
          if(!Display.isNull(link.getLabel()))lines(edge,"label",link.getLabel());
        }
        text(page,"warning",diagram.getWarningOrError());
      }else if(diagram instanceof SequenceDiagram sequence){
        attr(page,"status","complete");attr(page,"semantic_model","sequence");
        for(Participant participant:sequence.participants()){
          Element n=child(page,"node");attr(n,"id",participant.getCode());attr(n,"alias",participant.getCode());
          attr(n,"uid",participant.getUid());attr(n,"type",participant.getType());attr(n,"visible",true);
          attr(n,"order",participant.getOrder());attr(n,"initial_life",participant.getInitialLife());
          lines(n,"label",participant.getDisplay(false));
          if(participant.getLocation()!=null)attr(n,"source_line",participant.getLocation().getPosition()+1);
          if(participant.getStereotype()!=null)text(n,"stereotype",participant.getStereotype().toString());
          if(sequence.getEnglober(participant)!=null)text(n,"box",sequence.getEnglober(participant).toString());
        }
        int eventIndex=0;
        for(Event event:sequence.events()){
          Element item=child(page,"event");attr(item,"index",eventIndex++);attr(item,"kind",event.getClass().getSimpleName());
          attr(item,"parallel",event.isParallel());
          if(event instanceof AbstractMessage message){
            attr(item,"source",message.getParticipant1()==null?null:message.getParticipant1().getCode());
            attr(item,"target",message.getParticipant2()==null?null:message.getParticipant2().getCode());
            attr(item,"uid",message.getUid());attr(item,"number",message.getMessageNumber());
            attr(item,"arrow",message.getArrowConfiguration());attr(item,"activate",message.isActivate());
            attr(item,"deactivate",message.isDeactivate());attr(item,"create",message.isCreate());attr(item,"destroy",message.isDestroy());
            if(message.getLineLocation()!=null)attr(item,"source_line",message.getLineLocation().getPosition()+1);
            lines(item,"label",message.getLabel());
            for(Note note:message.getNoteOnMessages())sequenceNote(child(item,"note"),note);
            if(message instanceof MessageExo exo)attr(item,"external_type",exo.getType());
          }else if(event instanceof Note note){sequenceNote(item,note);
          }else if(event instanceof LifeEvent life){
            attr(item,"participant",life.getParticipant().getCode());attr(item,"life_type",life.getType());
            attr(item,"message_uid",life.getMessage()==null?null:life.getMessage().getUid());
          }else if(event instanceof Grouping group){
            attr(item,"group_type",group.getType());attr(item,"level",group.getLevel());
            text(item,"title",group.getTitle());text(item,"comment",group.getComment());
          }else if(event instanceof Reference reference){
            for(Participant participant:reference.getParticipant())text(item,"participant",participant.getCode());
            lines(item,"label",reference.getStrings());
            for(Note note:reference.getNoteOnMessages())sequenceNote(child(item,"note"),note);
          }else if(event instanceof Delay delay){lines(item,"label",delay.getText());
          }else if(event instanceof Divider divider){lines(item,"label",divider.getText());
          }else{
            attr(item,"projection","unavailable");text(item,"native_description",event.toString());
            text(page,"warning","Unprojected sequence event: "+event.getClass().getName());
          }
        }
      }else{
        attr(page,"status","unsupported");text(page,"diagnostic","Native model "+diagram.getClass().getName()+" has no CucaDiagram graph projection.");if(failed==0)failed=3;
      }
      Path svg=renderDir.resolve("page-"+index+".svg");
      try(OutputStream stream=Files.newOutputStream(svg)){diagram.exportDiagram(stream,0,new FileFormatOption(FileFormat.SVG));}
      attr(page,"svg",svg.toString());index++;
    }
    if(index==0){attr(root,"status","error");text(root,"diagnostic","No PlantUML diagram blocks were parsed.");failed=2;}
    Transformer serializer=TransformerFactory.newInstance().newTransformer();
    serializer.setOutputProperty(OutputKeys.ENCODING,"UTF-8");
    serializer.transform(new DOMSource(doc),new StreamResult(output.toFile()));
    if(failed!=0)System.exit(failed);
  }
}
