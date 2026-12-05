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
