import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const OutletClass = () => {
  const config = {
    tableName: 'OutletClass',
    title: 'OutletClass ',
    singularTitle: '',
    codePrefix: 'OUTC',
    codeField: 'OutletClassCode',
    nameField: 'OutletClass',
    placeholder: 'e.g., '
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default OutletClass;