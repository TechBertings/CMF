import SalesAreaDataUtils from '../../components/utils/SalesAreaDataUtils';
const CG1 = () => {
  const config = {
    tableName: 'CG1',
    title: 'CG1',
    singularTitle: 'CG1',
    codePrefix: 'CG1',
    codeField: 'CG1Code',
    nameField: 'CG1',
    placeholder: 'e.g., SAN MIGEUL CORP'
  };

  return <SalesAreaDataUtils config={config} />;
};

export default CG1;